// Swaps a playful drawing's still picture for the live drawing when an essay is rendered.
// In the essay a drawing is written as <img data-drawing="its-id" src="still picture">, so
// feeds and the Visual index get an ordinary image, and the page gets the moving one.
import { sketches } from '../data/article-sketches.js';

const escapeAttribute = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function sketchMarkup(id) {
  const sketch = sketches[id];
  if (!sketch) return '';
  return `<svg class="playful-drawing" viewBox="0 0 600 300" role="img" aria-label="${escapeAttribute(sketch.label)}"><g fill="none" stroke-linejoin="round" stroke-linecap="round">${sketch.svg}</g></svg>`;
}

export function inlinePlayfulSketches(html) {
  return html.replace(/<img\b[^>]*\bdata-drawing=["']([^"']+)["'][^>]*>/g, (image, id) => sketchMarkup(id) || image);
}
