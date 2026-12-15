// Claps: anonymous appreciation for an article. No sign-in.
//
// Storage (KV ENGAGE): one key per visitor per article,
//   claps/v1/<slug>/<sha256(ip)>   value "<count>"   metadata { count }
// The count is repeated in the key's metadata so one list call totals an
// article without reading each value. No raw IP address is stored.
//
// Each clap also saves the article's running total under
//   clap-total/v1/<slug>   value "<total>"
// so a page view costs two small reads and no list call. The host's free plan
// allows 1,000 list calls a day, which page views alone would use up.
import { articlePath, resolveArticle } from './articles.js';
import { isJson, json, rateLimited, readJson, sameOrigin, visitorHash } from './engage-shared.js';

export const MAX_CLAPS = 10;
const MAX_BYTES = 1024;
const RATE_LIMIT = 60;       // clap requests per visitor ...
const RATE_WINDOW = 600;     // ... until the counter has been quiet for ten minutes
const ROOT = 'claps/v1/';
const prefix = slug => `${ROOT}${slug}/`;
const totalKey = slug => `clap-total/v1/${slug}`;
const wholeNumber = value => { const count = Math.floor(Number(value)); return Number.isFinite(count) && count > 0 ? count : 0; };
// Saving the total is a convenience for later views. A failure here must not fail the reader's request.
const remember = (kv, slug, total) => kv.put(totalKey(slug), String(total)).catch(() => {});

const unavailable = () => json({ error: 'Claps are not available yet.', configured: false }, 503);
const notFound = () => json({ error: 'Article not found.' }, 404);

function clamp(value) {
  const count = Math.floor(Number(value));
  return Number.isFinite(count) ? Math.min(MAX_CLAPS, Math.max(0, count)) : 0;
}

// Normally the count comes from the list result. The value is read only for a
// key that somehow lost its metadata.
async function countOf(kv, key) {
  if (key.metadata && key.metadata.count !== undefined) return clamp(key.metadata.count);
  return clamp(await kv.get(key.name));
}

async function eachKey(kv, keyPrefix, visit) {
  let cursor;
  do {
    const page = await kv.list({ prefix: keyPrefix, limit: 1000, cursor });
    for (const key of page.keys) await visit(key);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
}

// Claps from everyone except `ownKey`, plus that visitor's own count.
async function tally(kv, slug, ownKey) {
  let others = 0, mine = 0;
  await eachKey(kv, prefix(slug), async key => {
    const count = await countOf(kv, key);
    if (key.name === ownKey) mine = count; else others += count;
  });
  return { others, mine };
}

export async function getReactions({ request, env }) {
  if (!env.ENGAGE) return unavailable();
  const article = resolveArticle(new URL(request.url).searchParams.get('article'));
  if (!article) return notFound();
  const ownKey = prefix(article) + await visitorHash(request);
  const [stored, own] = await Promise.all([env.ENGAGE.get(totalKey(article)), env.ENGAGE.get(ownKey)]);
  // The stored total can trail this visitor's own latest clap by a moment, so it is never shown below their own count.
  if (stored !== null) return json({ article, claps: Math.max(wholeNumber(stored), clamp(own)), mine: clamp(own) });
  // Nothing stored yet for this article: count once, then remember it.
  const { others, mine } = await tally(env.ENGAGE, article, ownKey);
  await remember(env.ENGAGE, article, others + mine);
  return json({ article, claps: others + mine, mine });
}

export async function postReaction({ request, env }) {
  if (!env.ENGAGE) return unavailable();
  if (!sameOrigin(request)) return json({ error: 'Please clap from this website.' }, 403);
  if (!isJson(request)) return json({ error: 'Use a JSON request.' }, 415);
  const { value: input, problem } = await readJson(request, MAX_BYTES);
  if (problem === 'too-large') return json({ error: 'Request is too large.' }, 413);
  if (problem || !input || typeof input !== 'object' || Array.isArray(input)) return json({ error: 'Invalid request.' }, 400);
  const article = resolveArticle(input.article);
  if (!article) return notFound();
  if (!Number.isInteger(input.add) || input.add < 1 || input.add > MAX_CLAPS) return json({ error: `Send a whole number of claps from 1 to ${MAX_CLAPS}.` }, 400);

  const visitor = await visitorHash(request);
  if (await rateLimited(env.ENGAGE, [{ key: `clap-rate/${visitor}`, limit: RATE_LIMIT }], RATE_WINDOW)) return json({ error: 'Please wait a little before clapping again.' }, 429);

  const ownKey = prefix(article) + visitor;
  const before = clamp(await env.ENGAGE.get(ownKey));
  const mine = Math.min(MAX_CLAPS, before + input.add);
  if (mine !== before) await env.ENGAGE.put(ownKey, String(mine), { metadata: { count: mine } });
  // Total everyone else from the list and add this visitor's fresh count, so
  // the reply is right even if the list has not caught up with the write yet.
  const { others } = await tally(env.ENGAGE, article, ownKey);
  await remember(env.ENGAGE, article, others + mine);
  return json({ article, claps: others + mine, mine });
}

// Owner view: every article that has claps, most clapped first.
export async function clapTotals(kv) {
  const totals = new Map();
  await eachKey(kv, ROOT, async key => {
    const [slug, visitor] = key.name.slice(ROOT.length).split('/');
    if (!slug || !visitor) return;
    const entry = totals.get(slug) || { article: slug, path: articlePath(slug), total: 0, readers: 0 };
    const count = await countOf(kv, key);
    if (count > 0) { entry.total += count; entry.readers += 1; }
    totals.set(slug, entry);
  });
  return [...totals.values()]
    .filter(entry => entry.total > 0)
    .sort((a, b) => b.total - a.total || (a.article < b.article ? -1 : 1));
}
