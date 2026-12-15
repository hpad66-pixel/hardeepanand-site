// The quote gallery: every pull quote in a published article, plus any standalone
// lines listed in content/quotes.json. Each quote links back to where it came from.
import { existsSync, readFileSync } from 'node:fs';
import { readArticles, isVisible } from './content.js';

const PULL = /<blockquote[^>]*class="[^"]*pullquote[^"]*"[^>]*>([\s\S]*?)<\/blockquote>/g;
const plain = (html) => html.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replaceAll('&quot;', '"').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();

export function pullQuotes(html = '') {
  return [...html.matchAll(PULL)].map(([, inner]) => {
    const paragraph = inner.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    return paragraph ? plain(paragraph[1]) : '';
  }).filter(Boolean);
}

export function quoteId(text) {
  return text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s]/g, '').trim().split(/\s+/).slice(0, 8).join('-');
}

export function allQuotes(prod = true, curatedPath = 'content/quotes.json') {
  const found = [];
  for (const post of readArticles(['substack/2026', 'linkedin/2026', 'owos/2026', 'author/2026']).filter((p) => isVisible(p.status, prod))) {
    for (const text of pullQuotes(post.body)) found.push({ text, title: post.title, href: `/writing/${post.slug}/`, date: post.date });
  }
  // Read the recovered pages from disk so this also runs in plain Node, outside the site build.
  const recovered = existsSync('content/published-pages.json') ? JSON.parse(readFileSync('content/published-pages.json', 'utf8')) : [];
  for (const page of recovered.filter((p) => isVisible(p.status, prod))) {
    for (const text of pullQuotes(page.body)) found.push({ text, title: page.title, href: `/${page.path}/`, date: page.date });
  }
  if (existsSync(curatedPath)) {
    for (const item of JSON.parse(readFileSync(curatedPath, 'utf8'))) {
      if (item && item.text) found.push({ text: String(item.text).trim(), title: item.title || '', href: item.href || '', date: item.date || '' });
    }
  }
  const seen = new Set();
  return found
    .filter((quote) => { const id = quoteId(quote.text); if (!id || seen.has(id)) return false; seen.add(id); return true; })
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .map((quote) => ({ ...quote, id: quoteId(quote.text) }));
}
