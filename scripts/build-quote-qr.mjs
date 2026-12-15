// Draws one scan code per gallery quote into public/quotes/qr/<id>.png.
// A reader on a computer points a phone at it; the phone opens the gallery on that
// line with a Save button, so the wallpaper or card lands in their photos.
// Needs a Mac (it uses scripts/qr.swift). Run it after adding a quote: node scripts/build-quote-qr.mjs
// The pictures are committed. A quote without one simply keeps the plain download.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { allQuotes } from '../src/lib/quotes.js';
import { SITE } from '../src/lib/seo.js';

export const sendAddress = (id) => `${SITE}/quotes/?send=${id}`;

const folder = 'public/quotes/qr';
mkdirSync(folder, { recursive: true });
const ids = allQuotes(true).map((quote) => quote.id);
for (const file of readdirSync(folder)) if (!ids.includes(file.replace(/\.png$/, ''))) rmSync(`${folder}/${file}`);
const pairs = ids.flatMap((id) => [sendAddress(id), `${folder}/${id}.png`]);
process.stdout.write(execFileSync('swift', ['scripts/qr.swift', ...pairs], { encoding: 'utf8' }));
console.log(`Quote gallery: ${ids.length} scan codes written to ${folder}.`);
