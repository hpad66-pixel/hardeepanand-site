// Reader comments. Reading is public; posting needs the site's own reader
// sign-in (see reader-auth.js). Every new comment waits for the owner: it is
// stored as "pending" and only "approved" comments are shown.
//
// Storage (KV ENGAGE): comments/v1/<slug>/<id>
//   value    { id, name, body, createdAt, author, status, provider?, email?, moderatedAt? }
//   metadata { status }
// `author` is a SHA-256 of the signed-in email. `provider` is how the reader
// signed in. `email` is PRIVATE: it is for the owner only and must never be
// part of a public reply (see publicComment). Records written before the
// site's own sign-in have neither field; records written before moderation
// existed have no status and stay visible.
import { resolveArticle } from './articles.js';
import { isJson, json, rateLimited, readJson, sameOrigin, sha256Hex, visitorHash } from './engage-shared.js';
import { cleanName, readSession, signInReady } from './reader-auth.js';

export const COMMENT_STATUSES = ['pending', 'approved', 'hidden'];
export const COMMENTS_ROOT = 'comments/v1/';
export const commentKey = (article, id) => `${COMMENTS_ROOT}${article}/${id}`;
// No status means an older record: visible. An unrecognized status stays hidden.
export const commentStatus = record => (record?.status === undefined ? 'approved' : COMMENT_STATUSES.includes(record.status) ? record.status : 'hidden');

const PAGE = 30;
const MAX_LIST_CALLS = 4;
const MAX_BYTES = 12000;
const RATE_WINDOW = 600;      // seconds
const RATE_PER_AUTHOR = 5;    // comments per signed-in reader per window
const RATE_PER_IP = 10;       // comments per IP address per window

// The only fields a reader ever receives. The email, the provider and the
// author hash stay out of every public reply.
const publicComment = ({ id, name, body, createdAt }) => ({ id, name, body, createdAt });
const configured = env => Boolean(env.ENGAGE && signInReady(env));

// The signed-in reader, from the site's own session cookie. Cloudflare Access
// plays no part in reader sign-in: an Access token is not looked at here.
export async function readerIdentity(request, env) {
  const session = await readSession(request, env);
  if (!session) return null;
  return { id: await sha256Hex(session.email), email: session.email, name: session.name, provider: session.provider };
}

// Public: approved comments only, newest first.
// Served at GET /engage/comments and, for older callers, GET /api/comments.
export async function listComments({ request, env }) {
  if (!configured(env)) return json({ error: 'Discussion is not open yet.', configured: false }, 503);
  const url = new URL(request.url);
  const article = resolveArticle(url.searchParams.get('article'));
  if (!article) return json({ error: 'Article not found.' }, 404);
  let cursor = url.searchParams.get('cursor') || undefined;
  if (cursor && cursor.length > 1024) return json({ error: 'Invalid page.' }, 400);
  const comments = [];
  let complete = false;
  // Pending and hidden comments share the prefix, so keep listing until the
  // page has something to show (or a sensible amount of work has been done).
  for (let calls = 0; calls < MAX_LIST_CALLS && comments.length < PAGE; calls += 1) {
    const page = await env.ENGAGE.list({ prefix: `${COMMENTS_ROOT}${article}/`, limit: PAGE, cursor });
    // The key's metadata rules out pending and hidden comments without reading them.
    const candidates = page.keys.filter(key => commentStatus(key.metadata || {}) === 'approved');
    const records = await Promise.all(candidates.map(key => env.ENGAGE.get(key.name, 'json')));
    for (const record of records) if (record && commentStatus(record) === 'approved') comments.push(publicComment(record));
    if (page.list_complete || !page.cursor) { complete = true; break; }
    cursor = page.cursor;
  }
  return json({ comments, cursor: complete ? null : cursor });
}

export async function postComment({ request, env }) {
  if (!configured(env)) return json({ error: 'Discussion is not open yet.' }, 503);
  if (!sameOrigin(request)) return json({ error: 'Please post from this website.' }, 403);
  const identity = await readerIdentity(request, env);
  if (!identity) return json({ error: 'Sign in to leave a comment.' }, 401);
  if (!isJson(request)) return json({ error: 'Use a JSON request.' }, 415);
  const { value: input, problem } = await readJson(request, MAX_BYTES);
  if (problem === 'too-large') return json({ error: 'Comment is too long.' }, 413);
  if (problem === 'empty') return json({ error: 'Add a comment.' }, 400);
  if (problem) return json({ error: 'Invalid comment.' }, 400);
  const article = resolveArticle(input?.article);
  // The form sends the display name; left blank, the name from sign-in is used.
  const name = (typeof input?.name === 'string' ? input.name.trim() : '') || cleanName(identity.name);
  const body = typeof input?.body === 'string' ? input.body.trim() : '';
  if (!article) return json({ error: 'Article not found.' }, 404);
  if (!name || name.length > 60 || /[\r\n\x00-\x1f]/.test(name) || !body || body.length > 2000) return json({ error: 'Use a display name up to 60 characters and a comment up to 2,000 characters.' }, 400);
  const limited = await rateLimited(env.ENGAGE, [
    { key: `comment-rate/author/${identity.id}`, limit: RATE_PER_AUTHOR },
    { key: `comment-rate/ip/${await visitorHash(request)}`, limit: RATE_PER_IP },
  ], RATE_WINDOW);
  if (limited) return json({ error: 'Please wait a little before posting another comment.' }, 429);
  const id = `${String(9999999999999 - Date.now()).padStart(13, '0')}-${crypto.randomUUID()}`;
  const comment = { id, name, body, createdAt: new Date().toISOString(), author: identity.id, status: 'pending', provider: identity.provider, email: identity.email };
  await env.ENGAGE.put(commentKey(article, id), JSON.stringify(comment), { metadata: { status: 'pending' } });
  return json({ ok: true, status: 'pending', comment: publicComment(comment) }, 201);
}
