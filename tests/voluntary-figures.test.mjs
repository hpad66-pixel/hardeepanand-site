import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { inlineVoluntaryFigures, voluntaryFigures } from '../src/lib/voluntary-figures.js';

const articlePath = 'content/substack/2026/2026-12-15-g20-water-reuse-voluntary-miami-dade-law.md';
const exportDir = 'public/images/articles/whats-voluntary-is-voluntary';
const ids = Object.keys(voluntaryFigures);
const files = Object.values(voluntaryFigures).flatMap(({ file }) => [`${file}.svg`, `${file}-mobile.svg`]);

const attrs = source => Object.fromEntries([...source.matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
const stripTags = source => source.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&quot;/g, '"').trim();

function textRows(source) {
  const rows = [];
  for (const [, attrSource, inner] of source.matchAll(/<text([^>]*)>([\s\S]*?)<\/text>/g)) {
    const attr = attrs(attrSource);
    const size = Number(attr['font-size'] || 16);
    const x = Number(attr.x);
    let y = Number(attr.y);
    const anchor = attr['text-anchor'] || 'start';
    const first = stripTags(inner.split('<tspan')[0]);
    const list = first ? [{ value: first, y }] : [];
    for (const [, tspanAttrSource, tspanInner] of inner.matchAll(/<tspan([^>]*)>([\s\S]*?)<\/tspan>/g)) {
      y += Number(attrs(tspanAttrSource).dy || Math.round(size * 1.25));
      list.push({ value: stripTags(tspanInner), y });
    }
    for (const row of list.filter(item => item.value)) {
      const width = row.value.length * size * 0.58;
      const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
      rows.push({ text: row.value, left, right: left + width, top: row.y - size * 0.72, bottom: row.y + size * 0.22 });
    }
  }
  return rows;
}

function boxedLabels(source) {
  const boxes = [];
  const groups = [...source.matchAll(/<g class="vs-motion gv-(?:reveal|pulse)"[^>]*>([\s\S]*?)<\/g>/g)];
  for (const [groupIndex, [, group]] of groups.entries()) {
    const rectMatch = group.match(/<rect([^>]*)\/>/);
    if (!rectMatch) continue;
    const rect = attrs(rectMatch[1]);
    const bounds = { x: Number(rect.x), y: Number(rect.y), w: Number(rect.width), h: Number(rect.height) };
    for (const row of textRows(group)) boxes.push({ ...row, groupIndex, rect: bounds });
  }
  return boxes;
}

test('voluntary article keeps ten figure placeholders, one dark pull quote and illustrated mode', () => {
  const article = fs.readFileSync(articlePath, 'utf8');
  assert.match(article, /^presentation: illustrated$/m);
  assert.match(article, /^status: PUBLISHED$/m);
  assert.equal((article.match(/class="editorial-figure voluntary-figure"/g) || []).length, 10);
  for (const id of ids) assert.match(article, new RegExp(`id="${id}"`));
  assert.equal((article.match(/class="pullquote pullquote-dark"/g) || []).length, 1);
  assert.match(article, /We regulate the damage, but never book the natural asset\./);
  assert.equal((article.match(/<blockquote class="pullquote">/g) || []).length, 1, 'one lighter call-out answers the dark plate');
  assert.match(article, /That means putting them on the books\./);
  assert.doesNotMatch(article, /<svg /);
  assert.doesNotMatch(article, /[–—]/, 'no en or em dashes in the article');
  assert.doesNotMatch(article, /Monday/);
});

test('voluntary figures inline with replay, motion, unique ids and both compositions', () => {
  const rendered = inlineVoluntaryFigures(fs.readFileSync(articlePath, 'utf8'));
  assert.equal((rendered.match(/class="figure-replay"/g) || []).length, 10);
  assert.equal((rendered.match(/class="diagram-stage"/g) || []).length, 10);
  assert.equal((rendered.match(/class="diagram-wide"/g) || []).length, 10);
  assert.equal((rendered.match(/class="diagram-mobile"/g) || []).length, 10);
  for (const cls of ['gv-draw', 'gv-reveal', 'gv-pulse', 'gv-fade', 'gv-rise']) assert.match(rendered, new RegExp(`class="vs-motion ${cls}`));
  const svgIds = [...rendered.matchAll(/<svg id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(svgIds.length, 20);
  assert.equal(new Set(svgIds).size, 20);
  const markers = [...rendered.matchAll(/<marker id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(markers).size, markers.length);
  for (const meta of Object.values(voluntaryFigures)) {
    assert.ok(meta.note.length > 20, `${meta.file} needs a boundary note`);
    assert.doesNotMatch(`${meta.title} ${meta.caption} ${meta.note}`, /[–—]/);
  }
});

test('voluntary SVGs are standalone, accessible, short-lined and finish moving within five seconds', () => {
  for (const file of files) {
    const svg = fs.readFileSync(`${exportDir}/${file}`, 'utf8');
    assert.match(svg, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.match(svg, /role="img"/);
    assert.match(svg, /<title id="gv-[a-z-]+-title">[^<]{10,}<\/title>/);
    assert.match(svg, /<desc id="gv-[a-z-]+-desc">[^<]{40,}<\/desc>/);
    assert.match(svg, /@media\(prefers-reduced-motion:reduce\)\{\.vs-motion\{animation:none!important\}\}/);
    assert.ok(fs.existsSync(`${exportDir}/${file.replace('.svg', '.png')}`), `${file} needs a static PNG export`);
    if (svg.includes('var(--figure-deep')) assert.match(svg, /var\(--figure-on-deep,#f5f3ed\)/);
    assert.doesNotMatch(svg, /[–—]/);

    for (const row of textRows(svg)) assert.ok(row.text.length <= 38, `${file} has an overlong label line: ${row.text}`);
    const minSize = file.endsWith('-mobile.svg') ? 13 : 12;
    for (const [, size] of svg.matchAll(/<text[^>]*font-size="([\d.]+)"/g)) assert.ok(Number(size) >= minSize, `${file} has ${size}px type, below the ${minSize}px floor`);

    const durations = Object.fromEntries([...svg.matchAll(/\.(gv-[a-z]+)\{[^}]*animation:gv-[a-z]+ ([\d.]+)s/g)].map(([, cls, sec]) => [cls, Number(sec)]));
    for (const [, cls, delay] of svg.matchAll(/class="vs-motion (gv-[a-z]+)" style="animation-delay:([\d.]+)s"/g)) {
      const end = Number(delay) + durations[cls];
      assert.ok(end <= 5, `${file} keeps moving until ${end}s (${cls})`);
    }
  }
});

test('voluntary labels stay inside their own boxes and do not collide', () => {
  for (const file of files) {
    const svg = fs.readFileSync(`${exportDir}/${file}`, 'utf8');
    const pad = file.endsWith('-mobile.svg') ? 5 : 7;
    const boxes = boxedLabels(svg);
    const outside = boxes.filter(box => box.left < box.rect.x + pad || box.right > box.rect.x + box.rect.w - pad || box.top < box.rect.y + pad || box.bottom > box.rect.y + box.rect.h - pad).map(box => box.text);
    assert.deepEqual(outside, [], `${file} has labels outside their own boxes`);
    const overlaps = [];
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.groupIndex !== b.groupIndex) continue;
        if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom + 2 && b.top < a.bottom + 2) overlaps.push([a.text, b.text]);
      }
    }
    assert.deepEqual(overlaps, [], `${file} has overlapping label rows`);
  }
});
