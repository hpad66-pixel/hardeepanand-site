import test from 'node:test';
import assert from 'node:assert/strict';
import { listComments, postComment, commentStatus } from '../src/server/comments.js';
import { readerLogin } from '../src/server/reader-auth.js';
import { engagementAdminRequest, ENGAGEMENT_AUDIT_PREFIX } from '../src/server/engagement-admin.js';
import { onRequest as gate } from '../functions/_middleware.js';
import { fakeKV, fakeBucket, accessToken, readerCookie, signInSettings, READER_AUDIENCE } from './engagement-fakes.mjs';
import fs from 'node:fs';
import publishedQuotes from '../src/server/published-quotes.js';

const site = 'https://hardeepanand.com';
const article = 'vital-signs';
const owner = async () => true;
const stranger = async () => false;

function setup(options) {
  const kv = fakeKV(options);
  const bucket = fakeBucket();
  return { kv, bucket, env: { ...signInSettings(), ENGAGE: kv, IDEAS: bucket, IDEAS_OWNER_EMAIL: 'owner@example.com' } };
}

// A comment from a reader signed in with the site's own session cookie.
async function comment(env, { email = 'reader@example.com', ip = '203.0.113.10', slug = article, name = 'Reader', body = 'A thoughtful note.' } = {}) {
  const request = new Request(`${site}/community/comments`, {
    method: 'POST',
    headers: { Origin: site, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip, Cookie: await readerCookie(env, { email }) },
    body: JSON.stringify({ article: slug, name, body }),
  });
  return postComment({ request, env });
}

const visible = async (env, { slug = article, route = '/engage/comments', cursor = '' } = {}) => {
  const response = await listComments({ request: new Request(`${site}${route}?article=${slug}${cursor ? `&cursor=${cursor}` : ''}`), env });
  assert.equal(response.status, 200);
  return response.json();
};

const adminGet = (env, query = '', authorize = owner) => engagementAdminRequest({ request: new Request(`${site}/api/admin/engagement${query}`), env }, authorize);
const moderate = (env, body, { authorize = owner, origin = site } = {}) => engagementAdminRequest({
  request: new Request(`${site}/api/admin/engagement`, {
    method: 'POST',
    headers: { ...(origin ? { Origin: origin } : {}), 'Content-Type': 'application/json', 'Cf-Access-Authenticated-User-Email': 'owner@example.com' },
    body: JSON.stringify(body),
  }),
  env,
}, authorize);

// Writes a record straight into storage, the way an earlier release would have.
let sequence = 0;
function seed(kv, { slug = article, status, name = 'Seeded', body = 'Seeded comment', at = Date.UTC(2026, 10, 1) + (sequence += 1000), metadata = status ? { status } : null } = {}) {
  const id = `${String(9999999999999 - at).padStart(13, '0')}-${crypto.randomUUID()}`;
  const record = { id, name, body, createdAt: new Date(at).toISOString(), author: 'a'.repeat(64), ...(status ? { status } : {}) };
  kv.records.set(`comments/v1/${slug}/${id}`, { value: JSON.stringify(record), metadata, expirationTtl: null });
  return id;
}

test('a new comment waits for review and is not shown to readers', async () => {
  const { env, kv } = setup();
  const response = await comment(env, { email: 'Reader@Example.com', body: '  Worth measuring.  ' });
  assert.equal(response.status, 201);
  const result = await response.json();
  assert.equal(result.ok, true);
  assert.equal(result.status, 'pending');
  assert.deepEqual(Object.keys(result.comment).sort(), ['body', 'createdAt', 'id', 'name']);

  const [key] = [...kv.records.keys()].filter(name => name.startsWith('comments/v1/'));
  assert.equal(key, `comments/v1/${article}/${result.comment.id}`);
  const stored = JSON.parse(kv.records.get(key).value);
  assert.equal(stored.status, 'pending');
  assert.equal(stored.body, 'Worth measuring.');
  assert.match(stored.author, /^[0-9a-f]{64}$/);
  assert.deepEqual(kv.records.get(key).metadata, { status: 'pending' });
  // The reader's email is kept with the comment, for the owner only, and nowhere else. Their IP address is never kept.
  assert.equal(stored.email, 'reader@example.com');
  assert.equal(stored.provider, 'email');
  const elsewhere = JSON.stringify([...kv.records].filter(([name]) => name !== key)).toLowerCase();
  assert(!elsewhere.includes('reader@example.com'));
  assert(!JSON.stringify([...kv.records]).includes('203.0.113.10'));
  assert(!JSON.stringify(result).toLowerCase().includes('reader@example.com'), 'the reply to the reader carries no email');

  for (const route of ['/engage/comments', '/api/comments']) assert.deepEqual(await visible(env, { route }), { comments: [], cursor: null });
  // The pending comment is ruled out from the key listing alone; its text is never read.
  kv.calls.get = 0;
  await visible(env);
  assert.equal(kv.calls.get, 0);
});

test('approve shows a comment, hide removes it again, delete erases it', async () => {
  const { env, kv, bucket } = setup();
  const { comment: posted } = await (await comment(env)).json();
  const key = `comments/v1/${article}/${posted.id}`;

  const approved = await moderate(env, { action: 'approve', article, id: posted.id });
  assert.equal(approved.status, 200);
  assert.deepEqual(await approved.json(), { ok: true, action: 'approve', article, id: posted.id, status: 'approved' });
  assert.deepEqual(kv.records.get(key).metadata, { status: 'approved' });
  assert.deepEqual((await visible(env)).comments, [posted]);
  assert.deepEqual((await visible(env, { route: '/api/comments' })).comments, [posted]);

  assert.equal((await (await moderate(env, { action: 'hide', article: `/writing/${article}/`, id: posted.id })).json()).status, 'hidden');
  assert.deepEqual((await visible(env)).comments, []);
  assert.equal(JSON.parse(kv.records.get(key).value).status, 'hidden');

  assert.equal((await (await moderate(env, { action: 'approve', article, id: posted.id })).json()).status, 'approved');
  assert.equal((await visible(env)).comments.length, 1);

  assert.equal((await (await moderate(env, { action: 'delete', article, id: posted.id })).json()).status, 'deleted');
  assert.equal(kv.records.has(key), false);
  assert.deepEqual((await visible(env)).comments, []);
  assert.equal((await moderate(env, { action: 'approve', article, id: posted.id })).status, 404);

  // Each change leaves a private audit entry that names the owner but never copies the comment.
  const audit = [...bucket.records].filter(([name]) => name.startsWith(ENGAGEMENT_AUDIT_PREFIX)).map(([, value]) => JSON.parse(value));
  assert.deepEqual(audit.map(entry => `${entry.previousStatus}>${entry.status}`).sort(), ['approved>deleted', 'approved>hidden', 'hidden>approved', 'pending>approved']);
  assert(audit.every(entry => entry.actor === 'owner@example.com' && entry.article === article && entry.id === posted.id));
  assert(!JSON.stringify(audit).includes(posted.body));
});

test('comments stored before moderation existed stay visible, and can still be moderated', async () => {
  const { env, kv } = setup();
  const legacy = seed(kv, { name: 'Early reader', body: 'Posted before review existed.' });
  seed(kv, { status: 'pending' });
  seed(kv, { status: 'hidden' });
  seed(kv, { status: 'spam-folder' });                       // an unknown status is never shown
  seed(kv, { status: 'pending', metadata: null });           // the record decides when metadata is missing
  assert.equal(commentStatus({}), 'approved');
  assert.equal(commentStatus({ status: 'spam-folder' }), 'hidden');
  const { comments } = await visible(env);
  assert.deepEqual(comments.map(entry => entry.id), [legacy]);
  assert.deepEqual(Object.keys(comments[0]).sort(), ['body', 'createdAt', 'id', 'name']);

  const listed = await (await adminGet(env)).json();
  assert.equal(listed.comments.find(entry => entry.id === legacy).status, 'approved');
  assert.equal((await moderate(env, { action: 'hide', article, id: legacy })).status, 200);
  assert.deepEqual((await visible(env)).comments, []);
});

test('the public list keeps looking past comments that are not approved', async () => {
  const { env, kv } = setup();
  const older = [seed(kv, { status: 'approved', at: Date.UTC(2026, 0, 1) }), seed(kv, { at: Date.UTC(2026, 0, 2) })];
  for (let index = 0; index < 40; index += 1) seed(kv, { status: index % 2 ? 'pending' : 'hidden', at: Date.UTC(2026, 5, 1) + index });
  const first = await visible(env);
  assert.deepEqual(first.comments.map(entry => entry.id), [older[1], older[0]], 'newest first');
  assert.equal(first.cursor, null);

  // A long approved thread still pages with the cursor.
  const many = setup();
  for (let index = 0; index < 70; index += 1) seed(many.kv, { status: 'approved', at: Date.UTC(2026, 5, 1) + index });
  const seen = new Set();
  let cursor = '', pages = 0;
  do {
    const page = await visible(many.env, { cursor });
    page.comments.forEach(entry => seen.add(entry.id));
    cursor = page.cursor; pages += 1;
  } while (cursor && pages < 10);
  assert.equal(seen.size, 70);
  assert.equal(pages, 3);
});

test('comment posting is rate limited per signed-in reader and per IP address', async () => {
  const { env, kv } = setup();
  for (let attempt = 0; attempt < 5; attempt += 1) assert.equal((await comment(env, { ip: `203.0.113.${attempt}` })).status, 201);
  const limited = await comment(env, { ip: '203.0.113.99' });
  assert.equal(limited.status, 429);
  assert.match((await limited.json()).error, /wait/i);
  assert.equal([...kv.records.keys()].filter(name => name.startsWith('comments/v1/')).length, 5);

  // Many readers behind one address share the per-IP allowance.
  const shared = setup();
  for (let reader = 0; reader < 10; reader += 1) assert.equal((await comment(shared.env, { email: `reader${reader}@example.com`, ip: '198.51.100.7' })).status, 201);
  assert.equal((await comment(shared.env, { email: 'another@example.com', ip: '198.51.100.7' })).status, 429);
  assert.equal((await comment(shared.env, { email: 'another@example.com', ip: '198.51.100.8' })).status, 201);
  const rateKeys = [...shared.kv.records.keys()].filter(name => name.startsWith('comment-rate/'));
  assert(rateKeys.every(name => /^comment-rate\/(author|ip)\/[0-9a-f]{64}$/.test(name)));
  assert(rateKeys.every(name => shared.kv.records.get(name).expirationTtl === 600));
  // A rejected submission does not use up the allowance.
  const strict = setup();
  for (let attempt = 0; attempt < 8; attempt += 1) assert.equal((await comment(strict.env, { body: '' })).status, 400);
  assert.equal((await comment(strict.env)).status, 201);
});

test('posting still requires the reader sign-in, this website, and a published article', async () => {
  const { env, kv } = setup();
  const unsigned = new Request(`${site}/community/comments`, { method: 'POST', headers: { Origin: site, 'Content-Type': 'application/json' }, body: JSON.stringify({ article, name: 'Reader', body: 'Hello' }) });
  assert.equal((await postComment({ request: unsigned, env })).status, 401);
  // Cloudflare Access is for the owner's studio. Neither a studio token nor a token for the retired reader application signs a reader in.
  for (const [audience, extra] of [['private-studio', { ACCESS_AUD: 'private-studio' }], [READER_AUDIENCE, { COMMENTS_ACCESS_AUD: READER_AUDIENCE }]]) {
    const viaAccess = new Request(`${site}/community/comments`, { method: 'POST', headers: { Origin: site, 'Content-Type': 'application/json', 'Cf-Access-Jwt-Assertion': await accessToken('owner@example.com', audience) }, body: JSON.stringify({ article, name: 'Reader', body: 'Hello' }) });
    assert.equal((await postComment({ request: viaAccess, env: { ...env, ...extra } })).status, 401);
  }
  const elsewhere = new Request(`${site}/community/comments`, { method: 'POST', headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json', Cookie: await readerCookie(env) }, body: JSON.stringify({ article, name: 'Reader', body: 'Hello' }) });
  assert.equal((await postComment({ request: elsewhere, env })).status, 403);
  assert.equal((await comment(env, { slug: 'not-a-published-article' })).status, 404);
  assert.equal((await comment(env, { body: 'x'.repeat(2001) })).status, 400);
  assert.equal((await comment(env, { body: 'x'.repeat(13000) })).status, 413);
  assert.equal(kv.records.size, 0);
  // Without the session secret comments are closed, whatever else is set.
  assert.equal((await postComment({ request: unsigned, env: { ENGAGE: kv } })).status, 503);
  assert.equal((await postComment({ request: unsigned, env: { ENGAGE: kv, COMMENTS_ACCESS_AUD: READER_AUDIENCE } })).status, 503);

  // The older sign-in link, without a provider, still lands on the article's comments.
  const login = await readerLogin({ request: new Request(`${site}/community/login?article=adapt-dont-pivot`), env });
  assert.equal(login.status, 303);
  assert.equal(login.headers.get('Location'), '/climb/adapt-dont-pivot/#comments');
});

test('the engagement API is for the signed-in owner only', async () => {
  const { env, kv } = setup();
  const id = seed(kv, { status: 'pending' });
  for (const response of [
    await adminGet(env, '', stranger),
    await moderate(env, { action: 'approve', article, id }, { authorize: stranger }),
    // Without a configured owner email nobody qualifies, even with a valid studio sign-in.
    await adminGet({ ...env, IDEAS_OWNER_EMAIL: '' }, '', owner),
    // The real verifier rejects a request that carries no Access token at all.
    await engagementAdminRequest({ request: new Request(`${site}/api/admin/engagement`), env }),
  ]) {
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { error: 'Owner sign-in required.' });
  }
  assert.equal(JSON.parse(kv.records.get(`comments/v1/${article}/${id}`).value).status, 'pending');

  // The owner check asks Access for exactly the configured owner email.
  let asked;
  await adminGet(env, '', async (request, options) => { asked = options.ALLOWED_EMAIL; return true; });
  assert.equal(asked, 'owner@example.com');

  // The studio gate in front of /api/admin/* also covers this route; /engage/* stays public.
  let reached = 0;
  const next = async () => { reached += 1; return new Response('ok'); };
  assert.equal((await gate({ request: new Request(`${site}/api/admin/engagement`), env: {}, next })).status, 403);
  assert.equal(reached, 0);
  assert.equal((await gate({ request: new Request(`${site}/engage/reactions?article=${article}`), env: {}, next })).status, 200);
  assert.equal((await gate({ request: new Request(`${site}/engage/comments?article=${article}`), env: {}, next })).status, 200);
  assert.equal(reached, 2);
});

test('the owner sees claps, every comment newest first, and sign-up counts', async () => {
  const { env, kv, bucket } = setup();
  kv.records.set(`claps/v1/${article}/${'1'.repeat(64)}`, { value: '10', metadata: { count: 10 }, expirationTtl: null });
  kv.records.set(`claps/v1/${article}/${'2'.repeat(64)}`, { value: '4', metadata: { count: 4 }, expirationTtl: null });
  kv.records.set(`claps/v1/adapt-dont-pivot/${'1'.repeat(64)}`, { value: '3', metadata: { count: 3 }, expirationTtl: null });
  kv.records.set(`clap-rate/${'1'.repeat(64)}`, { value: '9', metadata: null, expirationTtl: 600 });
  const oldest = seed(kv, { at: Date.UTC(2026, 1, 1), body: 'Legacy' });
  const hidden = seed(kv, { status: 'hidden', at: Date.UTC(2026, 2, 1), slug: 'adapt-dont-pivot' });
  const approved = seed(kv, { status: 'approved', at: Date.UTC(2026, 3, 1) });
  const pending = seed(kv, { status: 'pending', at: Date.UTC(2026, 4, 1), name: 'New reader', body: 'Please review' });
  for (const [key, state] of [['a', 'active'], ['b', 'active'], ['c', 'pending'], ['d', 'stopped']]) bucket.records.set(`newsletter/v1/${key}.json`, JSON.stringify({ email: `${key}@example.com`, state }));
  bucket.records.set('website-inquiries/v1/x.json', JSON.stringify({ state: 'active' }));

  // Two gallery quotes have been responded to. The one with more responses comes first.
  const [quiet, loved] = publishedQuotes;
  kv.records.set('quote-totals/v1', { value: JSON.stringify({ [quiet]: { heart: 1 }, [loved]: { heart: 3, share: 1, card: 2, want: 1 }, 'not-in-the-gallery': { heart: 99 } }), metadata: null, expirationTtl: null });

  const response = await adminGet(env);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const data = await response.json();
  assert.equal(data.quotes.length, publishedQuotes.length, 'every gallery quote is listed, and nothing else');
  assert.deepEqual(data.quotes[0], { id: loved, heart: 3, share: 1, copy: 0, card: 2, wallpaper: 0, want: 1, hearts: 3, shares: 3, wants: 1 });
  assert.deepEqual(data.quotes[1], { id: quiet, heart: 1, share: 0, copy: 0, card: 0, wallpaper: 0, want: 0, hearts: 1, shares: 0, wants: 0 });
  assert.ok(data.quotes.slice(2).every(row => row.hearts + row.shares + row.wants === 0));
  assert.deepEqual(data.claps, [
    { article, path: '/writing/vital-signs/', total: 14, readers: 2 },
    { article: 'adapt-dont-pivot', path: '/climb/adapt-dont-pivot/', total: 3, readers: 1 },
  ]);
  assert.deepEqual(data.comments.map(entry => entry.id), [pending, approved, hidden, oldest]);
  assert.deepEqual(data.comments[0], { id: pending, article, path: '/writing/vital-signs/', name: 'New reader', body: 'Please review', createdAt: new Date(Date.UTC(2026, 4, 1)).toISOString(), status: 'pending', provider: null, email: null });
  assert.deepEqual(data.comments.map(entry => entry.status), ['pending', 'approved', 'hidden', 'approved']);
  assert.deepEqual(data.commentCounts, { pending: 1, approved: 2, hidden: 1, total: 4 });
  assert.equal(data.cursor, null);
  assert.deepEqual(data.subscribers, { total: 4, counted: true, pending: 1, active: 2, stopped: 1 });
  assert(!JSON.stringify(data).includes('@example.com'), 'sign-up emails are counted, never returned');
  assert(!('author' in data.comments[0]));

  // Paged, and filterable by status for the review queue.
  const firstPage = await (await adminGet(env, '?limit=3&only=comments')).json();
  assert.deepEqual(firstPage.comments.map(entry => entry.id), [pending, approved, hidden]);
  assert(!('claps' in firstPage) && !('subscribers' in firstPage));
  const secondPage = await (await adminGet(env, `?limit=3&only=comments&cursor=${encodeURIComponent(firstPage.cursor)}`)).json();
  assert.deepEqual(secondPage.comments.map(entry => entry.id), [oldest]);
  assert.equal(secondPage.cursor, null);
  assert.deepEqual((await (await adminGet(env, '?status=pending')).json()).comments.map(entry => entry.id), [pending]);
  assert.deepEqual((await (await adminGet(env, '?status=approved')).json()).comments.map(entry => entry.id), [approved, oldest]);
  assert.equal((await adminGet(env, '?status=everything')).status, 400);
  assert.equal((await adminGet(env, '?cursor=../../etc')).status, 400);

  // Without storage the page still loads, empty.
  const bare = await (await adminGet({ IDEAS_OWNER_EMAIL: 'owner@example.com' })).json();
  assert.deepEqual(bare, { storage: false, commentCounts: { pending: 0, approved: 0, hidden: 0, total: 0 }, comments: [], cursor: null, claps: [], quotes: [], subscribers: null });
});

test('moderation requests are validated before anything changes', async () => {
  const { env, kv, bucket } = setup();
  const id = seed(kv, { status: 'pending' });
  const key = `comments/v1/${article}/${id}`;
  const before = kv.records.get(key).value;
  assert.equal((await moderate(env, { action: 'approve', article, id }, { origin: 'https://evil.example' })).status, 403);
  for (const body of [{ action: 'publish', article, id }, { action: 'approve', article: '../secrets', id }, { action: 'approve', article, id: 'not-an-id' }, { action: 'approve', id }, { action: 'constructor', article, id }, null]) {
    assert.equal((await moderate(env, body)).status, 400);
  }
  assert.equal((await moderate(env, { action: 'delete', article: 'data-governance', id })).status, 404);
  assert.equal((await moderate({ ...env, ENGAGE: undefined }, { action: 'approve', article, id })).status, 503);
  const put = await engagementAdminRequest({ request: new Request(`${site}/api/admin/engagement`, { method: 'PUT', body: '{}' }), env }, owner);
  assert.equal(put.status, 405);
  assert.equal(kv.records.get(key).value, before);
  assert.equal(bucket.records.size, 0);

  // A failing audit store does not block the owner's decision.
  const flaky = { ...env, IDEAS: { put: async () => { throw new Error('R2 unavailable'); } } };
  assert.equal((await moderate(flaky, { action: 'approve', article, id })).status, 200);
  assert.equal(JSON.parse(kv.records.get(key).value).status, 'approved');
});

test('the owner page names each quote by its words and shows hearts, shares and wants', () => {
  const page = fs.readFileSync('src/pages/admin/engagement/index.astro', 'utf8');
  for (const hook of ['data-quotes data-quote-text={JSON.stringify(quoteText)}', 'renderQuotes(main.quotes || [])', 'data-stat="quote-shares"', "allQuotes(true).map(quote => [quote.id, quote.text])"]) assert.ok(page.includes(hook), hook);
  // Words reach the page as text, never as markup.
  assert.match(page, /el\('span', words\[row\.id\] \|\| /);
});
