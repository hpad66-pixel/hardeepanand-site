// The published articles that accept claps and comments.
// published-slugs.js is rewritten by scripts/build-published-slugs.mjs on every
// `npm run build`, from the same reading library the site is built from.
import published from './published-slugs.js';

// { "<slug>": "/writing/<slug>/" | "/climb/<slug>/" }
export const publishedArticles = Object.freeze({ ...published });

// The page address of a published article, or null.
export const articlePath = slug => (typeof slug === 'string' && Object.hasOwn(publishedArticles, slug) ? publishedArticles[slug] : null);

// Readers' requests may name an article three ways: "vital-signs",
// "writing/vital-signs" or "/writing/vital-signs/". All three resolve to the
// bare slug, which is what storage keys use. Anything that is not a published
// article resolves to null.
export function resolveArticle(value) {
  if (typeof value !== 'string' || value.length > 200) return null;
  const match = /^\/?(?:(writing|climb)\/)?([a-z0-9-]+)\/?$/.exec(value);
  if (!match) return null;
  const [, section, slug] = match;
  const path = articlePath(slug);
  if (!path) return null;
  if (section && path !== `/${section}/${slug}/`) return null;
  return slug;
}
