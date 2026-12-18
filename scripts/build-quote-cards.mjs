// Makes one Instagram-ready card (1080 x 1350, 4:5) for every quote in the gallery,
// and keeps a vector master of each in design/quote-cards/ for print and merchandise.
// The vector masters are not served by the website.
// Run after adding or changing a pull quote: node scripts/build-quote-cards.mjs
// Then, on a Mac, make the scan codes that send a line to a phone: node scripts/build-quote-qr.mjs
import fs from 'node:fs';
import sharp from 'sharp';
import { allQuotes } from '../src/lib/quotes.js';

const out = 'public/quotes';
const walls = 'public/quotes/wallpapers';
const masters = 'design/quote-cards';
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(masters, { recursive: true });
fs.mkdirSync(walls, { recursive: true });
const esc = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;');

function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && `${line} ${word}`.length > max) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

function card(quote, dark, number) {
  const size = quote.text.length <= 80 ? 74 : quote.text.length <= 130 ? 62 : quote.text.length <= 190 ? 52 : 44;
  const lines = wrap(quote.text, Math.floor(900 / (size * 0.47)));
  const lead = Math.round(size * 1.28);
  const top = Math.round(675 - (lines.length * lead) / 2 + size * 0.8);
  const bg = dark ? '#092b3e' : '#f5f3ed';
  const ink = dark ? '#f5f3ed' : '#092b3e';
  const soft = dark ? '#bed0dc' : '#52616a';
  const gold = dark ? '#c9a55c' : '#89631f';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <rect width="1080" height="1350" fill="${bg}"/>
  <rect x="90" y="96" width="120" height="6" fill="${gold}"/>
  <text x="990" y="108" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="24" letter-spacing="4" fill="${soft}">NO. ${number}</text>
  <text x="90" y="${top - lead - 10}" font-family="Georgia, 'Times New Roman', serif" font-size="190" fill="${gold}">“</text>
  ${lines.map((row, i) => `<text x="90" y="${top + i * lead}" font-family="Georgia, 'Times New Roman', serif" font-size="${size}" fill="${ink}">${esc(row)}</text>`).join('\n  ')}
  <text x="90" y="1178" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="40" fill="${ink}">Hardeep Anand, P.E.</text>
  <text x="90" y="1226" font-family="Helvetica, Arial, sans-serif" font-size="24" letter-spacing="4" fill="${soft}">THE SYSTEMS LENS</text>
  <text x="990" y="1226" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="${soft}">hardeepanand.com</text>
</svg>`;
}

// A phone wallpaper (1170 x 2532). The top third stays clear for the lock-screen clock
// and the bottom stays clear for the phone's own controls.
function wallpaper(quote, number) {
  const size = quote.text.length <= 80 ? 86 : quote.text.length <= 130 ? 74 : quote.text.length <= 190 ? 64 : 56;
  const lines = wrap(quote.text, Math.floor(960 / (size * 0.47)));
  const lead = Math.round(size * 1.3);
  const top = Math.round(1560 - (lines.length * lead) / 2 + size * 0.8);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1170" height="2532" viewBox="0 0 1170 2532">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d3a52"/><stop offset="1" stop-color="#061c29"/></linearGradient></defs>
  <rect width="1170" height="2532" fill="url(#g)"/>
  <text x="105" y="${top - lead - 14}" font-family="Georgia, 'Times New Roman', serif" font-size="220" fill="#c9a55c">“</text>
  ${lines.map((row, i) => `<text x="105" y="${top + i * lead}" font-family="Georgia, 'Times New Roman', serif" font-size="${size}" fill="#f5f3ed">${esc(row)}</text>`).join('\n  ')}
  <rect x="105" y="${top + lines.length * lead + 20}" width="120" height="6" fill="#c9a55c"/>
  <text x="105" y="${top + lines.length * lead + 96}" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="44" fill="#f5f3ed">Hardeep Anand, P.E.</text>
  <text x="105" y="${top + lines.length * lead + 146}" font-family="Helvetica, Arial, sans-serif" font-size="26" letter-spacing="5" fill="#bed0dc">THE SYSTEMS LENS · NO. ${number}</text>
</svg>`;
}

const quotes = allQuotes(true);
const keep = new Set(quotes.map((quote) => `${quote.id}.png`));
for (const file of fs.readdirSync(out)) if (file.endsWith('.png') && !keep.has(file)) fs.unlinkSync(`${out}/${file}`);
for (const file of fs.readdirSync(masters)) if (file.endsWith('.svg') && !keep.has(file.replace('.svg', '.png'))) fs.unlinkSync(`${masters}/${file}`);
for (const [index, quote] of quotes.entries()) {
  // Numbered from the oldest up, the same way the gallery numbers them.
  const number = String(quotes.length - index).padStart(2, '0');
  const art = card(quote, index % 2 === 0, number);
  fs.writeFileSync(`${masters}/${quote.id}.svg`, art);
  await sharp(Buffer.from(art)).png().toFile(`${out}/${quote.id}.png`);
  await sharp(Buffer.from(wallpaper(quote, number))).png({ compressionLevel: 9 }).toFile(`${walls}/${quote.id}.png`);
}
for (const file of fs.readdirSync(walls)) if (file.endsWith('.png') && !keep.has(file)) fs.unlinkSync(`${walls}/${file}`);
console.log(`Made ${quotes.length} quote cards and ${quotes.length} phone wallpapers in ${out}, with vector masters in ${masters}.`);
