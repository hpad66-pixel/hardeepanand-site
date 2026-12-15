// Writes src/server/published-quotes.json: the ids of the quotes in the gallery.
// Pages Functions cannot read the content folder, so hearts and share counts are
// accepted only for ids on this list, which is rebuilt on every `npm run build`.
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { allQuotes } from '../src/lib/quotes.js';

export const publishedQuotesFile = fileURLToPath(new URL('../src/server/published-quotes.json', import.meta.url));
export const publishedQuoteIds = () => allQuotes(true).map((quote) => quote.id).sort();
export const serializeQuoteIds = (ids) => `${JSON.stringify(ids, null, 2)}\n`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ids = publishedQuoteIds();
  writeFileSync(publishedQuotesFile, serializeQuoteIds(ids));
  console.log(`Quote gallery: ${ids.length} published quotes written to src/server/published-quotes.json.`);
}
