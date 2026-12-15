// Hearts and share counts for the quote gallery. Anonymous, no sign-in.
//
// Storage (KV ENGAGE):
//   quote/v1/<id>/<action>/<sha256(ip)>   "1"   one key per visitor per action, so a
//                                               visitor counts once however often they tap
//   quote-totals/v1                       JSON  { "<id>": { heart, share, copy, card, wallpaper, want } }
// The page reads one totals record, so showing the gallery costs one read, not a
// listing. Totals are best effort under concurrency, like the site's other counters.
// No raw IP address is stored.
import published from './published-quotes.json' with { type: 'json' };
import { isJson, json, rateLimited, readJson, sameOrigin, visitorHash } from './engage-shared.js';

export const QUOTE_ACTIONS = ['heart', 'share', 'copy', 'card', 'wallpaper', 'want'];
const SHARE_ACTIONS = ['share', 'copy', 'card', 'wallpaper'];
const TOTALS_KEY = 'quote-totals/v1';
const MAX_BYTES = 512;
const RATE_LIMIT = 80;      // quote actions per visitor ...
const RATE_WINDOW = 600;    // ... per ten quiet minutes
const ids = new Set(published);

const unavailable = () => json({ error: 'Hearts are not available yet.', configured: false }, 503);

async function readTotals(kv) {
  const stored = await kv.get(TOTALS_KEY, 'json');
  return stored && typeof stored === 'object' ? stored : {};
}

// What the public sees for one quote: hearts, shares (every way of taking the line
// elsewhere, added together) and wants.
function summary(counts = {}) {
  const n = (action) => Math.max(0, Math.floor(Number(counts[action]) || 0));
  return { hearts: n('heart'), shares: SHARE_ACTIONS.reduce((sum, action) => sum + n(action), 0), wants: n('want') };
}

export async function quoteTotals(env) {
  const totals = await readTotals(env.ENGAGE);
  return Object.fromEntries([...ids].map((id) => [id, summary(totals[id])]));
}

// The owner's view keeps each action separate, most engaged first.
export async function quoteLeaderboard(env) {
  const totals = await readTotals(env.ENGAGE);
  return [...ids]
    .map((id) => ({ id, ...Object.fromEntries(QUOTE_ACTIONS.map((action) => [action, Math.max(0, Math.floor(Number(totals[id]?.[action]) || 0))])), ...summary(totals[id]) }))
    .sort((a, b) => (b.hearts + b.shares + b.wants) - (a.hearts + a.shares + a.wants) || (a.id < b.id ? -1 : 1));
}

export async function quoteReactionsRequest({ request, env }) {
  if (!env.ENGAGE) return unavailable();
  if (request.method === 'GET') return json({ quotes: await quoteTotals(env) });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (!sameOrigin(request)) return json({ error: 'Cross-site requests are not accepted.' }, 403);
  if (!isJson(request)) return json({ error: 'Send JSON.' }, 415);
  const { value: body, problem } = await readJson(request, MAX_BYTES);
  if (problem === 'too-large') return json({ error: 'Request is too large.' }, 413);
  if (problem || !body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid request.' }, 400);
  const quote = typeof body.quote === 'string' ? body.quote : '';
  const action = typeof body.action === 'string' ? body.action : '';
  if (!ids.has(quote)) return json({ error: 'Quote not found.' }, 404);
  if (!QUOTE_ACTIONS.includes(action)) return json({ error: 'Unknown action.' }, 400);
  const visitor = await visitorHash(request);
  if (await rateLimited(env.ENGAGE, [{ key: `quote-rate/${visitor}`, limit: RATE_LIMIT }], RATE_WINDOW)) return json({ error: 'Too many requests. Please try again later.' }, 429);
  const key = `quote/v1/${quote}/${action}/${visitor}`;
  const totals = await readTotals(env.ENGAGE);
  if (!(await env.ENGAGE.get(key))) {
    await env.ENGAGE.put(key, '1');
    totals[quote] = { ...totals[quote], [action]: Math.max(0, Math.floor(Number(totals[quote]?.[action]) || 0)) + 1 };
    await env.ENGAGE.put(TOTALS_KEY, JSON.stringify(totals));
  }
  return json({ quote, ...summary(totals[quote]) });
}
