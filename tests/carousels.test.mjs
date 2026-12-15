import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { carousels, slideImage } from '../src/data/carousels.js';

test('every carousel has its words and a picture for each slide', () => {
  assert.ok(carousels.length >= 3);
  const ids = new Set();
  for (const carousel of carousels) {
    assert.match(carousel.id, /^[a-z0-9-]+$/);
    assert.ok(!ids.has(carousel.id), `${carousel.id} appears twice`);
    ids.add(carousel.id);
    assert.ok(carousel.title && carousel.summary && carousel.dateLabel);
    assert.match(carousel.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(carousel.slides.length >= 2);
    carousel.slides.forEach((words, index) => {
      assert.ok(words.trim().length > 20, `${carousel.id} slide ${index + 1} needs its words for screen readers`);
      assert.ok(fs.existsSync(`public${slideImage(carousel, index)}`), `${carousel.id} slide ${index + 1} has no picture`);
    });
    const pictures = fs.readdirSync(`public/images/carousels/${carousel.id}`).filter((name) => name.endsWith('.webp'));
    assert.equal(pictures.length, carousel.slides.length, `${carousel.id} has a different number of pictures and slides`);
    assert.ok(carousel.posts.length >= 1, `${carousel.id} should link to where it was posted`);
    for (const post of carousel.posts) assert.match(post.href, /^https:\/\/www\.(linkedin|instagram)\.com\//);
    if (carousel.article) assert.match(carousel.article.href, /^\/(writing|climb)\/[a-z0-9-]+\/$/);
  }
});

test('carousels are listed newest first', () => {
  const dates = carousels.map((carousel) => carousel.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test('the gallery page, the Visual index shelf, the footer and the sitemap all point to the carousels', () => {
  const page = fs.readFileSync('src/pages/carousels.astro', 'utf8');
  assert.match(page, /data-carousel/);
  assert.match(page, /aria-label="Previous slide"/);
  assert.match(page, /aria-label="Next slide"/);
  assert.match(page, /rel="noopener noreferrer"/);
  assert.match(page, /prefers-reduced-motion/);
  assert.match(fs.readFileSync('src/components/ReadingRoom.astro', 'utf8'), /<CarouselShelf \/>/);
  assert.match(fs.readFileSync('src/layouts/Base.astro', 'utf8'), /href="\/carousels\/"/);
  assert.match(fs.readFileSync('src/pages/sitemap.xml.js', 'utf8'), /'\/carousels\/'/);
});
