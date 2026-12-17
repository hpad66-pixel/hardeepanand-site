import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { openers } from '../src/data/article-openers.js';
import { sketches } from '../src/data/article-sketches.js';

const read = (path) => fs.readFileSync(path, 'utf8');
const home = read('src/pages/index.astro');
const base = read('src/layouts/Base.astro');

test('the home page says who the site is for, what readers get, and gives one first step', () => {
  assert.match(home, /class="lens-promise"/);
  assert.match(home, /<dt>Who it&rsquo;s for<\/dt>/);
  assert.match(home, /<dt>What you get<\/dt>/);
  // the opening has one main button, and it leads to the question picker
  const opening = home.slice(0, home.indexOf('class="ways-in'));
  assert.equal((opening.match(/class="lens-primary"/g) ?? []).length, 1);
  assert.match(opening, /class="lens-primary" href="\/writing\/#start-here"/);
});

test('the home page explains Start here, Writing and Guides side by side, Start here first', () => {
  const strip = home.slice(home.indexOf('class="ways-in'), home.indexOf('</section>', home.indexOf('class="ways-in')));
  const order = [...strip.matchAll(/<strong>([^<]+)<\/strong>/g)].map((match) => match[1]);
  assert.deepEqual(order, ['Start here', 'Writing', 'Guides']);
  assert.equal((strip.match(/way-first/g) ?? []).length, 1, 'only one of the three is marked as the place to begin');
});

test('the menu leads with Start here and says in a line what Start here, Writing and Guides are', () => {
  const menu = base.slice(base.indexOf('class="ha-links"'), base.indexOf('</nav>'));
  const links = [...menu.matchAll(/<a [^>]*href="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(links[0], '/writing/#start-here');
  assert.ok(links.indexOf('/writing/') < links.indexOf('/guides/'));
  for (const href of ['/writing/#start-here', '/writing/', '/guides/']) {
    const link = menu.slice(menu.indexOf(`href="${href}"`));
    assert.match(link.slice(0, link.indexOf('</a>')), /<small>[^<]{12,}<\/small>/, `${href} needs its one-line explanation`);
  }
  assert.match(read('src/components/ReadingRoom.astro'), /data-room-legend="start-here"/);
  assert.match(read('src/pages/guides/[...slug].astro'), /class="guide-vs"/);
});

test('small gold labels and handwritten notes use the deeper gold', () => {
  const tokens = read('src/styles/tokens.css');
  assert.match(tokens, /--gold-ink:#6e4b0f/);
  assert.match(read('src/styles/waterworks.css'), /--wl-note:var\(--gold-ink\)/);
});

test('handwritten labels in the drawings carry their size, so phones can draw the small ones larger', () => {
  const drawings = [...Object.values(openers), ...Object.values(sketches)];
  let labels = 0;
  for (const drawing of drawings) {
    for (const label of drawing.svg.match(/<text class="wl-hand[^>]*>/g) ?? []) {
      labels += 1;
      assert.match(label, /style="--hs:\d+"/, `a handwritten label in "${drawing.title ?? drawing.label}" has no size for phones`);
    }
  }
  assert.ok(labels > 30);
  assert.match(read('src/styles/article-opener.css'), /@media\(max-width:650px\)\{\s*\.post-opener \.wl-hand,\.playful-sketch \.wl-hand\{font-size:max\(/);
});

test('the carousel has large arrows that keep keyboard focus, the slide words as text, and no hover-only styles', () => {
  const page = read('src/pages/carousels.astro');
  const css = read('src/styles/carousels.css');
  assert.match(page, /data-prev aria-label="Previous slide" aria-disabled="true"/);
  assert.doesNotMatch(page, /\.disabled\s*=/, 'a disabled button drops keyboard focus at the first and last slide');
  assert.match(page, /<ol class="cr-words-list" data-words/);
  assert.match(page, /data-live aria-live="polite"/);
  assert.match(page, /event\.key === 'Home'/);
  assert.match(page, /event\.key === 'End'/);
  assert.match(css, /\.cr-bar button\{[^}]*width:64px;height:64px/);
  assert.match(css, /\.cr-track:focus-visible\{outline:3px solid/);
  assert.match(css, /\.cr-bar button:focus-visible\{outline:3px solid/);
  // every hover effect sits inside a rule for devices that can hover, so nothing sticks after a tap
  const outsideHoverBlocks = css.replace(/@media\(hover:hover\)\{(?:[^{}]*\{[^{}]*\})+\}/g, '');
  assert.doesNotMatch(outsideHoverBlocks, /:hover/);
});

test('the opening line does not say "I", and is sized to stay on two lines', () => {
  assert.match(home, /<p class="lens-thesis">[^<]+<br\/>systems <em>legible\.<\/em><\/p>/);
  assert.doesNotMatch(home, /I make invisible/);
  const css = read('src/styles/home-waterline.css');
  assert.match(css, /\.notebook-home \.lens-opening-copy\{container-type:inline-size\}/);
  assert.match(css, /\.lens-thesis\{font-size:min\(clamp\(52px,5\.7vw,82px\),13\.8cqi\)\}/);
  assert.match(css, /\.lens-thesis\{font-size:min\(clamp\(38px,12\.2vw,80px\),calc\(\(100vw - 48px\) \/ 7\.25\)\)\}/);
});

test('the scrolling pipe is drawn on phones and narrower screens too, in a slim version', () => {
  const css = read('src/styles/home-waterline.css');
  const line = read('src/components/WaterLine.astro');
  // shown below the wide-screen cut-off, flagged as the slim version, and never in the way of a tap
  assert.match(css, /@media\(max-width:1279px\)\{\s*\.waterline\{display:block;[^}]*pointer-events:none;[^}]*--wl-slim:1\}/);
  assert.match(css, /@media\(min-width:1280px\)\{\.waterline\{display:block;/);
  // the stops keep their numbered badges there, and those turn gold when the water arrives
  assert.match(css, /\.has-waterline \.water-stop b\{display:grid/);
  assert.match(css, /\.has-waterline \.water-stop\.is-wet b\{background:var\(--wl-gold\)\}/);
  // phones leave a little more room on the left for it
  assert.match(css, /@media\(max-width:600px\)\{[^@]*\.notebook-home \.notebook-width\{width:calc\(100% - 46px\);margin-left:26px;margin-right:20px\}/);
  // the script picks the slim version from the stylesheet and keeps it clear of every section's words
  assert.match(line, /getPropertyValue\('--wl-slim'\)/);
  assert.match(line, /querySelectorAll\('\.notebook-width, \.reading-room'\)/);
  assert.match(line, /display === 'contents'/);
});
