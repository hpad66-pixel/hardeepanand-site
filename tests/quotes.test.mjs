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

test('every published quote has a phone wallpaper on disk, and no stale wallpapers remain', () => {
  const ids = new Set(allQuotes(true).map(quote => `${quote.id}.png`));
  const files = fs.readdirSync('public/quotes/wallpapers').filter(file => file.endsWith('.png'));
  for (const id of ids) assert.ok(files.includes(id), `missing wallpaper ${id}; run node scripts/build-quote-cards.mjs`);
  for (const file of files) assert.ok(ids.has(file), `stale wallpaper ${file}; run node scripts/build-quote-cards.mjs`);
});

test('the gallery page offers copy, share and save, and is linked from the footer', () => {
  const page = fs.readFileSync('src/pages/quotes.astro', 'utf8');
  for (const hook of ['data-quote-action="copy"', 'data-quote-action="share"', 'data-quote-action="card"', 'linkedin.com/sharing/share-offsite', 'download', "'@type': 'Quotation'", 'prefers-reduced-motion']) assert.ok(page.includes(hook), hook);
  assert.match(page, /min-height:44px/);
  // On phones the card and the wallpaper go to the share sheet, so they can be saved straight to Photos.
  assert.match(page, /navigator\.share\(\{ files: \[file\] \}\)/);
  assert.match(page, /navigator\.canShare\(\{ files: \[file\] \}\)/);
  assert.match(page, /pointer: coarse/);
  assert.match(page, /if \(onPhone\(\)\) \{\n[^\n]*\n\s+event\.preventDefault\(\);\n\s+const outcome = await saveToPhone/, 'the default download must be stopped before anything is awaited');
  // A phone that wants a fresh tap gets one big Save button, with the picture already loaded.
  assert.match(page, /outcome === 'blocked' && !openSend\(tile, 'phone'\)/);
  assert.match(page, /reason === 'AbortError' \? 'cancelled' : reason === 'NotAllowedError' \? 'blocked' : 'unsupported'/);
  assert.ok(fs.readFileSync('src/layouts/Base.astro', 'utf8').includes('href="/quotes/"'));
});

test('a reader on a computer gets a scan code that opens the same line on their phone', () => {
  const page = fs.readFileSync('src/pages/quotes.astro', 'utf8');
  // One scan code per gallery quote, and no stale ones.
  const codes = fs.readdirSync('public/quotes/qr').filter(file => file.endsWith('.png')).map(file => file.replace('.png', '')).sort();
  const gallery = allQuotes(true).map(quote => quote.id).sort();
  assert.deepEqual(codes, gallery, 'run node scripts/build-quote-qr.mjs after adding a quote');
  // The address in the code is the one the page understands.
  assert.match(fs.readFileSync('scripts/build-quote-qr.mjs', 'utf8'), /`\$\{SITE\}\/quotes\/\?send=\$\{id\}`/);
  assert.match(page, /new URLSearchParams\(window\.location\.search\)\.get\('send'\)/);
  assert.match(page, /\/\^\[a-z0-9-\]\{1,120\}\$\/\.test\(asked\)/, 'only a plain quote id is accepted from the address');
  assert.ok(gallery.every(id => /^[a-z0-9-]{1,120}$/.test(id)), 'every quote id fits the pattern the page accepts');
  // The dialog: a labelled modal with a close button, the code on white, and the download kept one click away.
  for (const hook of ['<dialog class="quote-send" data-send aria-labelledby="quote-send-title">', 'data-send-close aria-label="Close"', 'data-send-code', 'data-send-download download', 'data-send-save="wallpaper"', 'data-send-save="card"', 'dialog.showModal()', '.quote-send-code{', 'background:#fff']) assert.ok(page.includes(hook), hook);
  // The box is named by the heading on show, and its messages appear inside it, where an open box cannot hide them.
  assert.match(page, /dialog\.setAttribute\('aria-labelledby', mode === 'desk' \? 'quote-send-title' : 'quote-send-title-phone'\)/);
  assert.match(page, /outcome === 'blocked'\) note\('Tap once more to save it\.'\)/);
  // A quote without a scan code keeps the plain download.
  assert.match(page, /else if \(tile\.dataset\.scan && canAsk\) \{/);
  assert.match(page, /data-scan=\{quote\.scan \? `\/quotes\/qr\/\$\{quote\.id\}\.png` : undefined\}/);
});
