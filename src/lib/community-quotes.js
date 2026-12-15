// Lines from other people, shown in the quote gallery under "From the community".
// They live in content/community-quotes.json. Each entry:
//   status   "PUBLISHED" ships to the live site. Anything else is a draft, seen only in the local preview.
//   pinned   true for the one line that always comes first (Simi's).
//   name, role, text
//   source   where it was said, in a few words; url, the page it can be read on
//   date     when it was said: YYYY-MM-DD, YYYY-MM or YYYY, never more exact than the source
//   checked  the day the words were checked against that page, YYYY-MM-DD
// On the live site a line appears only if it is PUBLISHED and complete: every line but the pinned
// one must carry its source, an https address, a date and a checked date. Nobody is quoted without a source.
import { existsSync, readFileSync } from 'node:fs';

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const day = /^\d{4}-\d{2}-\d{2}$/;
// A line's own date may be a day, a month or only a year: a 1746 almanac has no day.
const when = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;

export function voiceId(entry) {
  const slug = (text) => text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s]/g, '').trim().split(/\s+/);
  return ['voice', ...slug(entry.name).slice(0, 3), ...slug(entry.text).slice(0, 4)].filter(Boolean).join('-');
}

// What is missing before a line may go live. An empty list means it is ready.
export function missing(entry) {
  const gaps = [];
  if (!entry.name) gaps.push('name');
  if (!entry.text) gaps.push('text');
  if (entry.pinned) return gaps;
  if (!entry.role) gaps.push('role');
  if (!entry.source) gaps.push('source');
  if (!/^https:\/\/[^\s"'<>]+$/.test(entry.url)) gaps.push('url');
  if (!when.test(entry.date)) gaps.push('date');
  if (!day.test(entry.checked)) gaps.push('checked');
  return gaps;
}

// How the date reads on the page: "April 2022", or just "1746" when the source gives only a year.
export function saidIn(date) {
  if (!when.test(date || '')) return '';
  const [year, month] = date.split('-');
  if (!month) return year;
  return new Date(`${year}-${month}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function readCommunityQuotes(path = 'content/community-quotes.json') {
  if (!existsSync(path)) return [];
  return JSON.parse(readFileSync(path, 'utf8'))
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      status: clean(item.status).toUpperCase() || 'DRAFT',
      pinned: item.pinned === true,
      name: clean(item.name), role: clean(item.role), text: clean(item.text),
      source: clean(item.source), url: clean(item.url), date: clean(item.date), checked: clean(item.checked),
    }))
    .map((entry) => ({ ...entry, draft: entry.status !== 'PUBLISHED', waiting: !entry.text }));
}

export function communityQuotes(prod = true, path = 'content/community-quotes.json') {
  const entries = readCommunityQuotes(path).filter((entry) => entry.name);
  // Live: published and complete only. Preview: drafts too, and the pinned place even while its line is awaited.
  const shown = entries.filter((entry) => (prod ? !entry.draft && missing(entry).length === 0 : Boolean(entry.text) || entry.pinned));
  // The pinned line always comes first. The rest keep the order of the file.
  return [...shown.filter((entry) => entry.pinned), ...shown.filter((entry) => !entry.pinned)].map((entry) => ({ ...entry, id: voiceId(entry) }));
}
