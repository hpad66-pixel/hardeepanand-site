import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { communityQuotes, missing, readCommunityQuotes, saidIn, voiceId } from '../src/lib/community-quotes.js';

const sourced = { role: 'Chief of something', source: 'A public speech', url: 'https://example.org/speech', date: '2025-03-01', checked: '2026-12-15' };
const write = (entries) => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'voices-')), 'community-quotes.json');
  fs.writeFileSync(file, JSON.stringify(entries));
  return file;
};

test('the pinned line always comes first, wherever it sits in the file', () => {
  const file = write([
    { status: 'PUBLISHED', name: 'First Listed', text: 'Listed first.', ...sourced },
    { status: 'PUBLISHED', name: 'Second Listed', text: 'Listed second.', ...sourced },
    { status: 'PUBLISHED', pinned: true, name: 'Simi Anand', text: 'Listed last, shown first.' },
  ]);
  assert.deepEqual(communityQuotes(true, file).map((voice) => voice.name), ['Simi Anand', 'First Listed', 'Second Listed']);
  assert.deepEqual(communityQuotes(false, file).map((voice) => voice.name), ['Simi Anand', 'First Listed', 'Second Listed']);
});

test('only published, complete lines reach the live site; nobody is quoted without a source', () => {
  const file = write([
    { status: 'DRAFT', name: 'Still A Draft', text: 'Not yet.', ...sourced },
    { status: 'PUBLISHED', name: 'No Source', text: 'Said somewhere.', role: 'Someone' },
    { status: 'PUBLISHED', name: 'Plain Http', text: 'Not a safe address.', ...sourced, url: 'http://example.org/x' },
    { status: 'PUBLISHED', name: 'Script Address', text: 'Not an address at all.', ...sourced, url: 'javascript:alert(1)' },
    { status: 'PUBLISHED', name: 'Never Checked', text: 'Nobody compared the words.', ...sourced, checked: '' },
    { status: 'PUBLISHED', name: 'Good Line', text: '  Spaces   are tidied. ', ...sourced },
  ]);
  const live = communityQuotes(true, file);
  assert.deepEqual(live.map((voice) => voice.name), ['Good Line']);
  assert.equal(live[0].text, 'Spaces are tidied.');
  assert.match(live[0].id, /^voice-good-line-spaces-are-tidied$/);
  // The local preview shows drafts, marked as drafts.
  const preview = communityQuotes(false, file);
  assert.equal(preview.length, 6);
  assert.equal(preview.find((voice) => voice.name === 'Still A Draft').draft, true);
});

test('the pinned place shows in the preview while its line is awaited, and never on the live site', () => {
  const file = write([{ status: 'DRAFT', pinned: true, name: 'Simi Anand', text: '' }, { status: 'PUBLISHED', name: 'Good Line', text: 'Here.', ...sourced }]);
  assert.deepEqual(communityQuotes(true, file).map((voice) => voice.name), ['Good Line']);
  const preview = communityQuotes(false, file);
  assert.deepEqual(preview.map((voice) => [voice.name, voice.waiting]), [['Simi Anand', true], ['Good Line', false]]);
  // Published but still empty: it stays off the live site.
  assert.deepEqual(communityQuotes(true, write([{ status: 'PUBLISHED', pinned: true, name: 'Simi Anand', text: '' }])), []);
  assert.deepEqual(communityQuotes(true, path.join(os.tmpdir(), 'no-such-file.json')), []);
});

test('the lines on file: one pinned place, it is Simi’s, and every published line is complete', () => {
  const entries = readCommunityQuotes();
  const pinned = entries.filter((entry) => entry.pinned);
  assert.equal(pinned.length, 1, 'exactly one line is pinned');
  assert.match(pinned[0].name, /^Simi\b/, 'the pinned line is Simi’s');
  for (const entry of entries) {
    assert.doesNotMatch(entry.text, /^["“]|["”]$/, `${entry.name}: the page adds the quote mark, so the text carries none`);
    assert.doesNotMatch(entry.text, /<|&[a-z]+;/, `${entry.name}: plain text only`);
    // Drafts too: no line sits in the file without its source, its date and the day its words were checked.
    if (entry.text) assert.deepEqual(missing(entry), [], `${entry.name} is on file without a full source`);
  }
  const ids = entries.filter((entry) => entry.text).map(voiceId);
  assert.equal(new Set(ids).size, ids.length, 'no line is on file twice');
  const live = communityQuotes(true);
  if (live.length && live.some((voice) => voice.pinned)) assert.equal(live[0].pinned, true);
});

test('a date is never shown more exactly than the source gives it', () => {
  assert.equal(saidIn('2022-04-28'), 'April 2022');
  assert.equal(saidIn('2020-06'), 'June 2020');
  assert.equal(saidIn('1746'), '1746');
  assert.equal(saidIn(''), '');
  assert.equal(saidIn('sometime in 2020'), '');
  assert.deepEqual(missing({ name: 'A', text: 'B', ...sourced, date: '1746' }), []);
  assert.deepEqual(missing({ name: 'A', text: 'B', ...sourced, date: '2020-13' }), ['date']);
  assert.deepEqual(missing({ name: 'A', text: 'B', ...sourced, checked: '2026' }), ['checked'], 'the checked date is always a full day');
});

test('the gallery shows the community section only when there are lines, and links out safely', () => {
  const page = fs.readFileSync('src/pages/quotes.astro', 'utf8');
  for (const hook of ['const voices = communityQuotes(import.meta.env.PROD);', '{voices.length > 0 && (', '<section class="voices" aria-labelledby="voices-title">', "voice.pinned ? 'voice-pinned'", 'target="_blank" rel="noopener noreferrer"', '.voice-pinned{column-span:all', 'Being quoted here does not mean the speaker endorses this site.']) assert.ok(page.includes(hook), hook);
  // These tiles are not hooked up to hearts, shares or cards, which belong to the site's own lines.
  assert.doesNotMatch(page, /class:list=\{\['quote-tile'[^\n]*voice/);
  assert.doesNotMatch(page.slice(page.indexOf('<section class="voices"'), page.indexOf('<section class="quotes-foot">')), /data-quote-action/);
});
