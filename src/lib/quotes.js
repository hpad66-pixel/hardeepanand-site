// The quote gallery: every pull quote in a published article, plus any standalone
// lines listed in content/quotes.json. Each quote links back to where it came from
// and carries its essay's topic, which the gallery uses as a theme.
import { existsSync, readFileSync } from 'node:fs';
import { readingLibrary } from './reading-library.js';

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
  for (const piece of readingLibrary(prod)) {
    for (const text of pullQuotes(piece.body)) found.push({ text, title: piece.title, href: piece.href, date: piece.date, topic: piece.topic });
  }
  if (existsSync(curatedPath)) {
    for (const item of JSON.parse(readFileSync(curatedPath, 'utf8'))) {
      if (item && item.text) found.push({ text: String(item.text).trim(), title: item.title || '', href: item.href || '', date: item.date || '', topic: item.topic || 'Ideas & practice' });
    }
  }
  const seen = new Set();
  return found
    .filter((quote) => { const id = quoteId(quote.text); if (!id || seen.has(id)) return false; seen.add(id); return true; })
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .map((quote) => ({ ...quote, id: quoteId(quote.text) }));
}
