// Owner-only view of reader engagement: claps per article, the comment
// moderation queue, and newsletter sign-up counts. Gated like the other
// owner APIs (see cms.js): the request must carry the owner's Access sign-in.
// This is the only place a commenter's email is ever returned.
import { verifyAccess } from './access.js';
import { articlePath } from './articles.js';
import { authorizeOwner, json } from './cms.js';
import { COMMENT_STATUSES, COMMENTS_ROOT, commentKey, commentStatus } from './comments.js';
import { clapTotals } from './reactions.js';
import { quoteLeaderboard } from './quote-reactions.js';
import { READER_PROVIDERS } from './reader-auth.js';

export const ENGAGEMENT_AUDIT_PREFIX = 'engagement/audit/v1/';
const NEWSLETTER_PREFIX = 'newsletter/v1/';
// Each sign-up's state lives inside its record, so a breakdown costs one read
// per reader. Past this many, only the total is reported.
const SUBSCRIBER_READ_LIMIT = 300;
const ACTIONS = { approve: 'approved', hide: 'hidden', delete: 'deleted' };
const COMMENT_ID = /^\d{13}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const CURSOR = /^(\d{13}-[0-9a-f-]{36})~([a-z0-9-]{1,120})$/;

// Moderation may concern an article that has since been unpublished, so the
// owner API accepts any well-formed slug (with or without writing/ or climb/).
function slugOf(value) {
  if (typeof value !== 'string' || value.length > 200) return '';
  const match = /^\/?(?:(?:writing|climb)\/)?([a-z0-9-]{1,120})\/?$/.exec(value);
  return match ? match[1] : '';
}

// Every comment key, newest first, with the status its metadata carries.
// Listing reads no comment text; older records without metadata count as approved.
async function commentIndex(kv) {
  const entries = [];
  let cursor;
  do {
    const page = await kv.list({ prefix: COMMENTS_ROOT, limit: 1000, cursor });
    for (const key of page.keys) {
      const [article, id] = key.name.slice(COMMENTS_ROOT.length).split('/');
      if (!article || !id) continue;
      entries.push({ key: key.name, article, id, sort: `${id}~${article}`, status: commentStatus(key.metadata || {}) });
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  // Ids start with an inverted timestamp, so ascending order is newest first.
  return entries.sort((a, b) => (a.sort < b.sort ? -1 : a.sort > b.sort ? 1 : 0));
}

async function commentPage(kv, { status, cursor, limit }) {
  const index = await commentIndex(kv);
  const counts = { pending: 0, approved: 0, hidden: 0, total: index.length };
  for (const entry of index) counts[entry.status] += 1;
  const wanted = index.filter(entry => (!status || entry.status === status) && (!cursor || entry.sort > cursor));
  const slice = wanted.slice(0, limit);
  const records = await Promise.all(slice.map(entry => kv.get(entry.key, 'json')));
  const comments = [];
  slice.forEach((entry, position) => {
    const record = records[position];
    if (!record) return;
    const actual = commentStatus(record);
    if (status && actual !== status) return;
    // Owner only: how the reader signed in, and their email. Comments saved
    // before the site's own sign-in have neither, and report null.
    const provider = READER_PROVIDERS.includes(record.provider) ? record.provider : null;
    const email = typeof record.email === 'string' && record.email ? record.email : null;
    comments.push({ id: entry.id, article: entry.article, path: articlePath(entry.article), name: record.name, body: record.body, createdAt: record.createdAt, status: actual, provider, email });
  });
  return { counts, comments, cursor: wanted.length > slice.length ? slice.at(-1).sort : null };
}

async function subscriberCounts(bucket) {
  if (!bucket?.list) return null;
  try {
    const keys = [];
    let cursor;
    do {
      const page = await bucket.list({ prefix: NEWSLETTER_PREFIX, cursor });
      for (const object of page.objects || []) keys.push(object.key);
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
    const summary = { total: keys.length, counted: false };
    if (keys.length > SUBSCRIBER_READ_LIMIT) return summary;
    const states = { pending: 0, active: 0, stopped: 0 };
    for (let start = 0; start < keys.length; start += 25) {
      const batch = await Promise.all(keys.slice(start, start + 25).map(async key => (await bucket.get(key))?.json().catch(() => null)));
      for (const entry of batch) if (entry && Object.hasOwn(states, entry.state)) states[entry.state] += 1;
    }
    return { ...summary, counted: true, ...states };
  } catch {
    return null;
  }
}

async function overview(request, env) {
  const url = new URL(request.url);
  const status = url.searchParams.get('status') || '';
  if (status && !COMMENT_STATUSES.includes(status)) return json({ error: 'Unknown comment status.' }, 400);
  const cursor = url.searchParams.get('cursor') || '';
  if (cursor && !CURSOR.test(cursor)) return json({ error: 'Invalid page.' }, 400);
  const limit = Math.min(100, Math.max(1, Math.floor(Number(url.searchParams.get('limit'))) || 50));
  const commentsOnly = url.searchParams.get('only') === 'comments';
  const page = env.ENGAGE
    ? await commentPage(env.ENGAGE, { status, cursor, limit })
    : { counts: { pending: 0, approved: 0, hidden: 0, total: 0 }, comments: [], cursor: null };
  const body = { storage: Boolean(env.ENGAGE), commentCounts: page.counts, comments: page.comments, cursor: page.cursor };
  if (commentsOnly) return json(body);
  return json({
    ...body,
    claps: env.ENGAGE ? await clapTotals(env.ENGAGE) : [],
    // Every gallery quote, most hearted, shared and wanted first.
    quotes: env.ENGAGE ? await quoteLeaderboard(env) : [],
    subscribers: await subscriberCounts(env.IDEAS),
  });
}

async function moderate(request, env) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'Save from this website.' }, 403);
  if (!env.ENGAGE) return json({ error: 'Engagement storage is unavailable.' }, 503);
  let input;
  try { input = await request.json(); } catch { return json({ error: 'Expected JSON.' }, 400); }
  const action = typeof input?.action === 'string' && Object.hasOwn(ACTIONS, input.action) ? input.action : '';
  const article = slugOf(input?.article);
  const id = typeof input?.id === 'string' && COMMENT_ID.test(input.id) ? input.id : '';
  if (!action || !article || !id) return json({ error: 'Choose approve, hide or delete, and name the article and comment.' }, 400);
  const key = commentKey(article, id);
  const record = await env.ENGAGE.get(key, 'json');
  if (!record) return json({ error: 'Comment not found.' }, 404);
  const at = new Date().toISOString();
  const status = ACTIONS[action];
  if (action === 'delete') await env.ENGAGE.delete(key);
  else await env.ENGAGE.put(key, JSON.stringify({ ...record, status, moderatedAt: at }), { metadata: { status } });
  if (env.IDEAS?.put) {
    // Same private audit trail as content status changes. The comment text is not copied into it.
    // A failed audit write must not undo or block the moderation itself.
    const actor = String(request.headers.get('Cf-Access-Authenticated-User-Email') || '').slice(0, 160);
    try {
      await env.IDEAS.put(`${ENGAGEMENT_AUDIT_PREFIX}${at}-${crypto.randomUUID()}.json`, JSON.stringify({ schema: 1, action, article, id, previousStatus: commentStatus(record), status, actor, at }), {
        httpMetadata: { contentType: 'application/json; charset=utf-8' },
      });
    } catch {}
  }
  return json({ ok: true, action, article, id, status });
}

export async function engagementAdminRequest({ request, env }, authorize = verifyAccess) {
  if (!await authorizeOwner(request, env, authorize)) return json({ error: 'Owner sign-in required.' }, 403);
  if (request.method === 'GET') return overview(request, env);
  if (request.method === 'POST') return moderate(request, env);
  return json({ error: 'Method not allowed.' }, 405);
}
