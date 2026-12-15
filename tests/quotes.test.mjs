import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { allQuotes, pullQuotes, quoteId } from '../src/lib/quotes.js';

test('pull quotes are read from article markup as plain text', () => {
  const html = '<p>Before.</p><blockquote class="pullquote pullquote-dark"><span class="pq-mark">“</span><p>Vision without execution is <em>fantasy</em>.</p><cite>Hardeep Anand</cite></blockquote><blockquote><p>Not a pull quote.</p></blockquote>';
  assert.deepEqual(pullQuotes(html), ['Vision without execution is fantasy.']);
  assert.equal(quoteId('Vision without execution is fantasy. Execution without vision is how broken systems survive.'), 'vision-without-execution-is-fantasy-execution-without-vision');
});

test('the gallery lists only published lines, each once, newest first, with a source', () => {
  const quotes = allQuotes(true);
  assert.ok(quotes.length >= 5, 'expected the published essays to yield several pull quotes');
  assert.equal(new Set(quotes.map(quote => quote.id)).size, quotes.length);
  for (const quote of quotes) {
    assert.ok(quote.text.length > 10);
    assert.match(quote.href, /^\/(writing|climb)\/[a-z0-9-]+\/$/);
    assert.doesNotMatch(quote.text, /<|&amp;/);
    assert.ok(quote.topic, 'each line carries its essay topic, used as a theme');
  }
  const dates = quotes.map(quote => quote.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
  const drafts = allQuotes(false).length;
  assert.ok(drafts >= quotes.length, 'the preview may show more, never fewer');
});

test('every published quote has an Instagram card on disk, and no stale cards remain', () => {
  const ids = new Set(allQuotes(true).map(quote => `${quote.id}.png`));
  const files = fs.readdirSync('public/quotes').filter(file => file.endsWith('.png'));
  for (const id of ids) assert.ok(files.includes(id), `missing card ${id}; run node scripts/build-quote-cards.mjs`);
  for (const file of files) assert.ok(ids.has(file), `stale card ${file}; run node scripts/build-quote-cards.mjs`);
});

test('the gallery page offers copy, share and save, and is linked from the footer', () => {
  const page = fs.readFileSync('src/pages/quotes.astro', 'utf8');
  for (const hook of ['data-quote-action="copy"', 'data-quote-action="share"', 'data-quote-action="card"', 'linkedin.com/sharing/share-offsite', 'download', "'@type': 'Quotation'", 'prefers-reduced-motion']) assert.ok(page.includes(hook), hook);
  assert.match(page, /min-height:44px/);
  // On phones the card and the wallpaper go to the share sheet, so they can be saved straight to Photos.
  assert.match(page, /navigator\.share\(\{ files: \[file\] \}\)/);
  assert.match(page, /navigator\.canShare\(\{ files: \[file\] \}\)/);
  assert.match(page, /pointer: coarse/);
  assert.match(page, /event\.preventDefault\(\);\n\s+const address/, 'the default download must be stopped before anything is awaited');
  assert.ok(fs.readFileSync('src/layouts/Base.astro', 'utf8').includes('href="/quotes/"'));
});
