import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Only these checked-in SVGs may be inlined. Article uploads never enter this path.
const figures = ['fig-01', 'fig-02', 'fig-03', 'fig-04'];

export function inlineLayerZeroFigures(html) {
  for (const name of figures) {
    const read = (suffix) => readFileSync(resolve('public/images/articles/layer-zero', `${name}${suffix}.svg`), 'utf8');
    const pattern = new RegExp(`<picture>\\s*<source[^>]*>\\s*<img[^>]*src="/images/articles/layer-zero/${name}\\.svg"[^>]*>\\s*</picture>`);
    const stageId = `diagram-layer-zero-${name}`;
    const markup = `<div class="diagram-stage" id="${stageId}"><div class="diagram-wide">${read('')}</div><div class="diagram-mobile">${read('-mobile')}</div></div><button class="figure-replay" type="button" aria-controls="${stageId}" aria-label="Replay figure ${Number(name.slice(4))} animation" hidden>Replay diagram ↻</button>`;
    html = html.replace(pattern, markup);
  }
  return html;
}
