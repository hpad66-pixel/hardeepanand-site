import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fakeKV } from './engagement-fakes.mjs';
import { quoteLeaderboard, quoteReactionsRequest, quoteTotals } from '../src/server/quote-reactions.js';
import { publishedQuoteIds, serializeQuoteIds } from '../scripts/build-published-quotes.mjs';

const ORIGIN = 'https://hardeepanand.com';
import ids from '../src/server/published-quotes.js';
const first = ids[0];
const post = (body, { ip = '203.0.113.5', origin = ORIGIN, type = 'application/json' } = {}) => new Request(`${ORIGIN}/engage/quotes`, {
  method: 'POST',
  headers: { ...(origin ? { Origin: origin } : {}), 'Content-Type': type, 'CF-Connecting-IP': ip },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});
const get = () => new Request(`${ORIGIN}/engage/quotes`);

test('the list of quotes that can be hearted is current with the gallery', () => {
  assert.ok(ids.length >= 5);
  assert.equal(fs.readFileSync('src/server/published-quotes.js', 'utf8'), serializeQuoteIds(publishedQuoteIds()), 'Run npm run build to refresh src/server/published-quotes.js');
});

test('a heart counts once per visitor, and totals add up across visitors', async () => {
  const env = { ENGAGE: fakeKV() };
  const one = await (await quoteReactionsRequest({ request: post({ quote: first, action: 'heart' }), env })).json();
  assert.deepEqual(one, { quote: first, hearts: 1, shares: 0, wants: 0 });
  const again = await (await quoteReactionsRequest({ request: post({ quote: first, action: 'heart' }), env })).json();
  assert.equal(again.hearts, 1, 'the same visitor cannot heart twice');
  const other = await (await quoteReactionsRequest({ request: post({ quote: first, action: 'heart' }, { ip: '203.0.113.9' }), env })).json();
  assert.equal(other.hearts, 2);
  const all = await (await quoteReactionsRequest({ request: get(), env })).json();
  assert.equal(all.quotes[first].hearts, 2);
  assert.equal(Object.keys(all.quotes).length, ids.length, 'every gallery quote is listed, even at zero');
});

test('shares add up every way of taking a line elsewhere, and the owner sees each kind', async () => {
  const env = { ENGAGE: fakeKV() };
  for (const action of ['share', 'copy', 'card', 'wallpaper', 'want']) {
    const response = await quoteReactionsRequest({ request: post({ quote: first, action }), env });
    assert.equal(response.status, 200);
  }
  assert.deepEqual((await quoteTotals(env))[first], { hearts: 0, shares: 4, wants: 1 });
  const board = await quoteLeaderboard(env);
  assert.equal(board[0].id, first, 'the most engaged quote comes first');
  assert.equal(board[0].wallpaper, 1);
  assert.equal(board[0].card, 1);
});

test('requests that should not count are refused', async () => {
  const env = { ENGAGE: fakeKV() };
  assert.equal((await quoteReactionsRequest({ request: post({ quote: 'not-a-quote', action: 'heart' }), env })).status, 404);
  assert.equal((await quoteReactionsRequest({ request: post({ quote: first, action: 'explode' }), env })).status, 400);
  assert.equal((await quoteReactionsRequest({ request: post({ quote: first, action: 'heart' }, { origin: 'https://evil.example' }), env })).status, 403);
  assert.equal((await quoteReactionsRequest({ request: post({ quote: first, action: 'heart' }, { origin: '' }), env })).status, 403);
  assert.equal((await quoteReactionsRequest({ request: post('quote=x', { type: 'text/plain' }), env })).status, 415);
  assert.equal((await quoteReactionsRequest({ request: post('not json'), env })).status, 400);
  assert.equal((await quoteReactionsRequest({ request: get(), env: {} })).status, 503);
  assert.deepEqual(await quoteTotals(env), Object.fromEntries(ids.map(id => [id, { hearts: 0, shares: 0, wants: 0 }])), 'nothing was counted');
});

test('one visitor cannot flood the counters, and no raw address is stored', async () => {
  const env = { ENGAGE: fakeKV() };
  let limited = 0;
  for (let i = 0; i < 90; i += 1) {
    const response = await quoteReactionsRequest({ request: post({ quote: ids[i % ids.length], action: 'heart' }), env });
    if (response.status === 429) limited += 1;
  }
  assert.ok(limited >= 5, 'requests past the limit are refused');
  const keys = (await env.ENGAGE.list({ limit: 1000 })).keys.map(key => key.name);
  assert.ok(keys.length > 0);
  assert.ok(keys.every(name => !name.includes('203.0.113.5')), 'the visitor address must only appear hashed');
});

test('code the host bundles for Functions avoids JSON imports with attributes', () => {
  // The host's bundler stops the whole publish on `import x from './file.json' with { type: 'json' }`.
  const chain = ['functions/engage/quotes.js', 'src/server/quote-reactions.js', 'src/server/engage-shared.js', 'src/server/published-quotes.js'];
  for (const file of chain) assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /with\s*\{\s*type\s*:/, file);
});

test('the gallery page talks to the quote route and the route is served', () => {
  const page = fs.readFileSync('src/pages/quotes.astro', 'utf8');
  for (const hook of ["'/engage/quotes'", 'data-quote-action="heart"', 'data-quote-action="wallpaper"', 'data-quote-action="want"', 'quote-chip', 'quote-ripple', 'prefers-reduced-motion']) assert.ok(page.includes(hook), hook);
  assert.ok(fs.existsSync('functions/engage/quotes.js'));
  const wallpapers = fs.readdirSync('public/quotes/wallpapers').filter(file => file.endsWith('.png')).map(file => file.replace('.png', '')).sort();
  assert.deepEqual(wallpapers, ids, 'every gallery quote has a phone wallpaper, and no stale ones remain');
});
