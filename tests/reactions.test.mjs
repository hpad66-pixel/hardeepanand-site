import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { getReactions, postReaction, clapTotals, MAX_CLAPS } from '../src/server/reactions.js';
import { publishedArticles, resolveArticle, articlePath } from '../src/server/articles.js';
import { publishedSlugs } from '../scripts/build-published-slugs.mjs';
import { fakeKV } from './engagement-fakes.mjs';

const site = 'https://hardeepanand.com';
const article = 'vital-signs';
const get = (kv, ip, slug = article) => getReactions({ request: new Request(`${site}/engage/reactions?article=${encodeURIComponent(slug)}`, { headers: { 'CF-Connecting-IP': ip } }), env: { ENGAGE: kv } });
const post = (kv, ip, body, { origin = site, type = 'application/json' } = {}) => postReaction({
  request: new Request(`${site}/engage/reactions`, {
    method: 'POST',
    headers: { ...(origin ? { Origin: origin } : {}), ...(type ? { 'Content-Type': type } : {}), 'CF-Connecting-IP': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }),
  env: { ENGAGE: kv },
});
const clapKeys = kv => [...kv.records.keys()].filter(key => key.startsWith('claps/v1/'));

test('the published list covers writing and climb articles and matches the content it was built from', () => {
  assert.deepEqual(publishedArticles, publishedSlugs(), 'src/server/published-slugs.js is out of date. Run npm run build.');
  assert.equal(articlePath('vital-signs'), '/writing/vital-signs/');
  assert.equal(articlePath('adapt-dont-pivot'), '/climb/adapt-dont-pivot/');
  for (const [slug, path] of Object.entries(publishedArticles)) {
    assert.match(path, /^\/(writing|climb)\/[a-z0-9-]+\/$/);
    for (const form of [slug, path, path.slice(1, -1)]) assert.equal(resolveArticle(form), slug);
  }
  for (const bad of ['not-a-published-article', 'climb/vital-signs', 'writing/adapt-dont-pivot', '/admin/', 'constructor', '__proto__', '../vital-signs', 'Vital-Signs', '', null, 42]) assert.equal(resolveArticle(bad), null);
});

test('a duplicate slug across writing and climb stops the build instead of merging two articles', () => {
  assert.deepEqual(publishedSlugs([{ path: 'writing/b' }, { path: 'climb/a' }]), { a: '/climb/a/', b: '/writing/b/' });
  assert.throws(() => publishedSlugs([{ path: 'writing/same' }, { path: 'climb/same' }]), /share the slug "same"/);
});

test('claps add up across visitors and each visitor stops at ten per article', async () => {
  const kv = fakeKV();
  assert.deepEqual(await (await get(kv, '203.0.113.1')).json(), { article, claps: 0, mine: 0 });
  assert.deepEqual(await (await post(kv, '203.0.113.1', { article, add: 3 })).json(), { article, claps: 3, mine: 3 });
  assert.deepEqual(await (await post(kv, '203.0.113.1', { article, add: 4 })).json(), { article, claps: 7, mine: 7 });
  // Asking for more than the remaining allowance tops out at ten.
  assert.deepEqual(await (await post(kv, '203.0.113.1', { article, add: 10 })).json(), { article, claps: MAX_CLAPS, mine: MAX_CLAPS });
  assert.deepEqual(await (await post(kv, '203.0.113.1', { article, add: 1 })).json(), { article, claps: 10, mine: 10 });
  assert.deepEqual(await (await post(kv, '203.0.113.2', { article, add: 2 })).json(), { article, claps: 12, mine: 2 });
  assert.deepEqual(await (await get(kv, '203.0.113.1')).json(), { article, claps: 12, mine: 10 });
  assert.deepEqual(await (await get(kv, '198.51.100.9')).json(), { article, claps: 12, mine: 0 });
  // The cap is per article: the same visitor starts fresh on another one.
  assert.deepEqual(await (await post(kv, '203.0.113.1', { article: 'climb/adapt-dont-pivot', add: 5 })).json(), { article: 'adapt-dont-pivot', claps: 5, mine: 5 });
  assert.deepEqual(await (await get(kv, '203.0.113.1')).json(), { article, claps: 12, mine: 10 });
});

test('claps are stored one key per visitor with the count in metadata and no raw IP address', async () => {
  const kv = fakeKV();
  await post(kv, '203.0.113.77', { article, add: 6 });
  const keys = clapKeys(kv);
  assert.equal(keys.length, 1);
  assert.match(keys[0], /^claps\/v1\/vital-signs\/[0-9a-f]{64}$/);
  assert.deepEqual(kv.records.get(keys[0]).metadata, { count: 6 });
  assert.equal(kv.records.get(keys[0]).value, '6');
  assert.equal(kv.records.get(keys[0]).expirationTtl, null);
  assert(!JSON.stringify([...kv.records]).includes('203.0.113.77'));
});

test('a clap walks every page of the list, and a page view only reads the stored total', async () => {
  const kv = fakeKV({ pageSize: 2 });
  for (let visitor = 1; visitor <= 6; visitor += 1) await post(kv, `203.0.113.${visitor}`, { article, add: 2 });
  kv.calls.list = 0;
  assert.deepEqual(await (await post(kv, '203.0.113.7', { article, add: 2 })).json(), { article, claps: 14, mine: 2 });
  assert.equal(kv.calls.list, 4, 'seven keys at two a page');
  assert.equal(kv.records.get('clap-total/v1/vital-signs').value, '14');
  // The host's free plan allows 1,000 list calls a day, so a page view must not make one.
  kv.calls.get = 0; kv.calls.list = 0;
  assert.deepEqual(await (await get(kv, '203.0.113.3')).json(), { article, claps: 14, mine: 2 });
  assert.deepEqual(await (await get(kv, '198.51.100.20')).json(), { article, claps: 14, mine: 0 });
  assert.equal(kv.calls.list, 0);
  assert.equal(kv.calls.get, 4);
  assert.deepEqual(await clapTotals(kv), [{ article, path: '/writing/vital-signs/', total: 14, readers: 7 }]);
});

test('the first view of an article counts once and remembers the total, and a stale total never hides the claps a reader gave', async () => {
  const kv = fakeKV();
  const reader = '203.0.113.40';
  await post(kv, reader, { article, add: 4 });
  kv.records.delete('clap-total/v1/vital-signs');
  kv.calls.list = 0;
  assert.deepEqual(await (await get(kv, reader)).json(), { article, claps: 4, mine: 4 });
  assert.equal(kv.calls.list, 1, 'counted once');
  assert.equal(kv.records.get('clap-total/v1/vital-signs').value, '4');
  assert.deepEqual(await (await get(kv, reader)).json(), { article, claps: 4, mine: 4 });
  assert.equal(kv.calls.list, 1, 'and not again');
  // A total that has not caught up with this reader's latest clap is lifted to their own count.
  await kv.put('clap-total/v1/vital-signs', '1');
  assert.deepEqual(await (await get(kv, reader)).json(), { article, claps: 4, mine: 4 });
  // A total that cannot be saved does not fail the reader's request.
  const broken = fakeKV();
  const put = broken.put.bind(broken);
  broken.put = async (key, ...rest) => { if (key.startsWith('clap-total/')) throw new Error('storage is full'); return put(key, ...rest); };
  assert.deepEqual(await (await post(broken, reader, { article, add: 2 })).json(), { article, claps: 2, mine: 2 });
  assert.deepEqual(await (await get(broken, reader)).json(), { article, claps: 2, mine: 2 });
});

test('nothing the host bundles for Functions imports JSON with attributes', () => {
  // The host's bundler stops the whole publish on `import x from './file.json' with { type: 'json' }`.
  const root = new URL('..', import.meta.url);
  const files = ['functions', 'src/server'].flatMap(folder => readdirSync(new URL(folder, root), { recursive: true }).filter(name => name.endsWith('.js')).map(name => `${folder}/${name}`));
  assert.ok(files.length > 20);
  for (const file of files) assert.doesNotMatch(readFileSync(new URL(file, root), 'utf8'), /with\s*\{\s*type\s*:/, file);
});

test('clap requests are rate limited by hashed IP with their own key prefix', async () => {
  const kv = fakeKV();
  for (let attempt = 0; attempt < 60; attempt += 1) assert.equal((await post(kv, '203.0.113.5', { article, add: 1 })).status, 200);
  const limited = await post(kv, '203.0.113.5', { article: 'data-governance', add: 1 });
  assert.equal(limited.status, 429);
  assert.equal(clapKeys(kv).length, 1, 'a limited request must not store a clap');
  const rateKeys = [...kv.records.keys()].filter(key => key.startsWith('clap-rate/'));
  assert.equal(rateKeys.length, 1);
  assert.match(rateKeys[0], /^clap-rate\/[0-9a-f]{64}$/);
  assert.equal(kv.records.get(rateKeys[0]).expirationTtl, 600);
  // Another visitor is unaffected.
  assert.equal((await post(kv, '203.0.113.6', { article, add: 1 })).status, 200);
});

test('unknown articles, other origins and malformed requests never reach storage', async () => {
  const kv = fakeKV();
  assert.equal((await get(kv, '203.0.113.1', 'not-a-published-article')).status, 404);
  assert.equal((await get(kv, '203.0.113.1', 'civic-curriculum-draft-that-is-not-live')).status, 404);
  assert.equal((await post(kv, '203.0.113.1', { article: 'not-a-published-article', add: 1 })).status, 404);
  assert.equal((await post(kv, '203.0.113.1', { article, add: 1 }, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await post(kv, '203.0.113.1', { article, add: 1 }, { origin: null })).status, 403);
  assert.equal((await post(kv, '203.0.113.1', { article, add: 1 }, { type: 'text/plain' })).status, 415);
  assert.equal((await post(kv, '203.0.113.1', { article, add: 1, padding: 'x'.repeat(2000) })).status, 413);
  assert.equal((await post(kv, '203.0.113.1', '{not json')).status, 400);
  assert.equal((await post(kv, '203.0.113.1', '[1]')).status, 400);
  for (const add of [0, 11, -1, 1.5, '3', null, undefined]) assert.equal((await post(kv, '203.0.113.1', { article, add })).status, 400);
  assert.equal(kv.records.size, 0);
  assert.equal(kv.calls.put, 0);
});

test('a chunked request cannot get around the size limit', async () => {
  const kv = fakeKV();
  const body = new ReadableStream({ start(controller) { controller.enqueue(new TextEncoder().encode(JSON.stringify({ article, add: 1, padding: 'x'.repeat(5000) }))); controller.close(); } });
  const request = new Request(`${site}/engage/reactions`, { method: 'POST', duplex: 'half', headers: { Origin: site, 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.1' }, body });
  assert.equal((await postReaction({ request, env: { ENGAGE: kv } })).status, 413);
  assert.equal(kv.records.size, 0);
});

test('claps answer 503 with a clear message when the KV store is not bound', async () => {
  for (const response of [
    await getReactions({ request: new Request(`${site}/engage/reactions?article=${article}`), env: {} }),
    await postReaction({ request: new Request(`${site}/engage/reactions`, { method: 'POST', headers: { Origin: site, 'Content-Type': 'application/json' }, body: JSON.stringify({ article, add: 1 }) }), env: {} }),
  ]) {
    assert.equal(response.status, 503);
    assert.match(response.headers.get('Content-Type'), /application\/json/);
    assert.deepEqual(await response.json(), { error: 'Claps are not available yet.', configured: false });
  }
});

test('public engagement routes are served by Functions and bundle for Cloudflare', async () => {
  const routes = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8'));
  for (const route of ['/engage/*', '/community/*', '/api/*']) assert(routes.include.includes(route), `${route} must be routed to Functions`);
  const { build } = await import('esbuild');
  const bundled = await build({
    entryPoints: ['functions/engage/reactions.js', 'functions/engage/comments.js', 'functions/community/comments.js', 'functions/api/comments.js', 'functions/api/admin/engagement.js'],
    absWorkingDir: new URL('..', import.meta.url).pathname, outdir: 'out', bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent',
  });
  assert.equal(bundled.outputFiles.length, 5);
  const reactions = bundled.outputFiles.find(file => file.path.endsWith('/engage/reactions.js')).text;
  assert.match(reactions, /onRequestGet/);
  assert.match(reactions, /onRequestPost/);
  assert(reactions.includes('/writing/vital-signs/'), 'the published list must be bundled with the function');
});

test('claps behave the same against a real Workers KV namespace', async () => {
  const { Miniflare } = await import('miniflare'), { build } = await import('esbuild');
  const bundled = await build({ stdin: { contents: "import {getReactions,postReaction} from './src/server/reactions.js'; export default {fetch(request,env){return request.method==='POST'?postReaction({request,env}):getReactions({request,env});}}", resolveDir: process.cwd() }, bundle: true, write: false, format: 'esm', platform: 'neutral' });
  const mf = new Miniflare({ compatibilityDate: '2025-06-01', modules: true, script: bundled.outputFiles[0].text, kvNamespaces: ['ENGAGE'] });
  const clap = (ip, add) => mf.dispatchFetch(`${site}/engage/reactions`, { method: 'POST', headers: { Origin: site, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip }, body: JSON.stringify({ article, add }) });
  try {
    assert.deepEqual(await (await clap('203.0.113.1', 8)).json(), { article, claps: 8, mine: 8 });
    assert.deepEqual(await (await clap('203.0.113.1', 8)).json(), { article, claps: 10, mine: 10 });
    assert.deepEqual(await (await clap('203.0.113.2', 1)).json(), { article, claps: 11, mine: 1 });
    const read = await mf.dispatchFetch(`${site}/engage/reactions?article=${article}`, { headers: { 'CF-Connecting-IP': '203.0.113.2' } });
    assert.deepEqual(await read.json(), { article, claps: 11, mine: 1 });
    const kv = await mf.getKVNamespace('ENGAGE');
    const listed = await kv.list({ prefix: 'claps/v1/vital-signs/' });
    assert.deepEqual(listed.keys.map(key => key.metadata.count).sort((a, b) => a - b), [1, 10]);
    assert(listed.keys.every(key => /^claps\/v1\/vital-signs\/[0-9a-f]{64}$/.test(key.name)));
  } finally { await mf.dispose(); }
});
