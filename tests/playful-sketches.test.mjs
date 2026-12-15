import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { openers } from '../src/data/article-openers.js';
import { sketches } from '../src/data/article-sketches.js';
import { inlinePlayfulSketches, sketchMarkup } from '../src/lib/playful-sketches.js';

const essays = fs.readdirSync('content/substack/2026').filter((name) => name.endsWith('.md')).map((name) => fs.readFileSync(`content/substack/2026/${name}`, 'utf8'));
const used = essays.flatMap((body) => [...body.matchAll(/<img\b[^>]*\bdata-drawing="([^"]+)"[^>]*>/g)].map((match) => ({ id: match[1], tag: match[0] })));

test('every playful drawing named in an essay exists, with a still picture and its words', () => {
  assert.ok(used.length >= 4);
  for (const { id, tag } of used) {
    assert.ok(sketches[id], `${id} has no drawing`);
    const still = tag.match(/\bsrc="([^"]+)"/)[1];
    assert.ok(fs.existsSync(`public${still}`), `${id} has no still picture at ${still}`);
    assert.match(tag, /\balt="[^"]{40,}"/, `${id} needs a description for screen readers`);
  }
  for (const [id, sketch] of Object.entries(sketches)) {
    assert.ok(sketch.title && sketch.label.length > 40 && sketch.svg.length > 200, `${id} is incomplete`);
    assert.ok(used.some((item) => item.id === id), `${id} is drawn but no essay uses it`);
  }
});

test('the still picture is swapped for the live drawing, and unknown ids are left alone', () => {
  const html = '<figure><img src="/a.webp" data-drawing="the-people-behind-the-tap" alt="x"><figcaption>c</figcaption></figure>';
  const out = inlinePlayfulSketches(html);
  assert.match(out, /<svg class="playful-drawing" viewBox="0 0 600 300" role="img" aria-label="[^"]+">/);
  assert.doesNotMatch(out, /<img/);
  const unknown = '<img src="/a.webp" data-drawing="not-a-drawing" alt="x">';
  assert.equal(inlinePlayfulSketches(unknown), unknown);
  assert.equal(sketchMarkup('not-a-drawing'), '');
});

test('the generated scene pictures are gone from the two essays', () => {
  for (const body of essays) {
    assert.doesNotMatch(body, /AI-generated editorial/);
    assert.doesNotMatch(body, /operators-at-treatment-plant|community-plant-tour|deconstruction-recovery|organics-recovery/);
  }
});

test('the civic curriculum and waste essays each open with a drawing', () => {
  for (const slug of ['civic-curriculum', 'there-is-no-away']) {
    assert.ok(openers[slug], `${slug} has no opening drawing`);
    assert.ok(openers[slug].line && openers[slug].label.length > 40);
  }
});
