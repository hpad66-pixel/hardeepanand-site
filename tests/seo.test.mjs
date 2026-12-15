import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { articleSchema, bylineNames, parseNames, AUTHOR } from '../src/lib/seo.js';

test('every article gets Article and Breadcrumb structured data with the author, date and address', () => {
  const [article, crumbs] = articleSchema({ title: 'Vital Signs', description: 'A capital plan tells us what we spent.', path: 'writing/vital-signs', date: '2026-06-07', words: 1800 });
  assert.equal(article['@type'], 'Article');
  assert.equal(article.url, 'https://hardeepanand.com/writing/vital-signs/');
  assert.equal(article.mainEntityOfPage['@id'], article.url);
  assert.equal(article.datePublished, '2026-06-07');
  assert.equal(article.author.name, 'Hardeep Anand');
  assert.deepEqual(article.author.sameAs, AUTHOR.sameAs);
  assert.equal(article.publisher.name, 'The Systems Lens');
  assert.equal(article.wordCount, 1800);
  assert.equal(crumbs['@type'], 'BreadcrumbList');
  assert.deepEqual(crumbs.itemListElement.map(item => item.name), ['Home', 'Writing', 'Vital Signs']);
  assert.doesNotThrow(() => JSON.stringify([article, crumbs]));
});

test('missing or malformed details are left out, never invented', () => {
  const [article] = articleSchema({ title: 'T'.repeat(140), path: '/climb/in-your-head/', date: 'soon' });
  assert.equal(article.url, 'https://hardeepanand.com/climb/in-your-head/');
  assert.ok(!('datePublished' in article));
  assert.ok(!('description' in article));
  assert.ok(!('wordCount' in article));
  assert.ok(article.headline.length <= 110);
});

test('co-authors appear in the byline and in the structured data only when an article names them', () => {
  assert.equal(bylineNames(''), 'Hardeep Anand');
  assert.equal(bylineNames('Simi Anand'), 'Hardeep Anand and Simi Anand');
  assert.equal(bylineNames('A One, B Two'), 'Hardeep Anand, A One and B Two');
  assert.deepEqual(parseNames('A One and B Two'), ['A One', 'B Two']);
  const [solo] = articleSchema({ title: 'Solo', path: 'writing/solo' });
  assert.equal(solo.author.name, 'Hardeep Anand');
  const [joint] = articleSchema({ title: 'Joint', path: 'writing/joint', coauthors: 'Simi Anand' });
  assert.deepEqual(joint.author.map(person => person.name), ['Hardeep Anand', 'Simi Anand']);
});

test('both article templates pass the article type, author, date and structured data to the page head', () => {
  for (const file of ['src/pages/writing/[slug].astro', 'src/pages/[...path].astro']) {
    const source = fs.readFileSync(file, 'utf8');
    assert.match(source, /type="article"/, file);
    assert.match(source, /structuredData=\{structuredData\}/, file);
    assert.match(source, /author=\{byline\}/, file);
    assert.match(source, /publishedTime=\{post\.date\}/, file);
  }
  const head = fs.readFileSync('src/layouts/Base.astro', 'utf8');
  for (const tag of ['name="author"', 'article:published_time', 'article:author', 'og:site_name', 'rel="canonical"', 'name="description"']) assert.ok(head.includes(tag), tag);
  assert.ok(!fs.readdirSync('content/substack/2026').some(file => /coauthors:\s*\S/.test(fs.readFileSync(`content/substack/2026/${file}`, 'utf8'))), 'no article carries a co-author until Hardeep names one');
});
