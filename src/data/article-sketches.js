// Playful drawings that sit inside an article, in the same hand as the opening drawing.
// They replace stock or generated scene pictures. Keyed by the figure's id in the essay.
// Canvas is 600 x 300. `title` is the short name shown in the Visual index.
import { kit } from './article-openers.js';
const { INK, pipe, drop, hand, person, arrow } = kit;

// A visitor: the same stick figure as `person`, without the hard hat.
const visitor = (x, ground, { s = 1 } = {}) =>
  `<g transform="translate(${x} ${ground}) scale(${s})" stroke="${INK}" stroke-width="3.5">` +
  `<path d="M0 -60 V-28 M0 -28 l-10 28 M0 -28 l10 28 M0 -52 l-14 20 M0 -52 l14 20"/><circle cx="0" cy="-72" r="11" fill="var(--wl-white)"/></g>`;
const wheel = (x, y, r = 20) =>
  `<g class="wl-spin"><circle cx="${x}" cy="${y}" r="${r}" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/>` +
  `<path d="M${x} ${y - r + 4} V${y + r - 4} M${x - r + 4} ${y} H${x + r - 4}" stroke="${INK}" stroke-width="2.6"/></g>` +
  `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--wl-gold)" stroke="${INK}" stroke-width="2"/>`;

export const sketches = {
  // The Civic Curriculum We Never Had
  'the-people-behind-the-tap': {
    title: 'The people behind the tap',
    label: 'A water pipe runs to a tap filling a glass. Along the way three workers in hard hats stand under it: one beside a gauge, one with a clipboard, one beside a valve wheel. Handwritten notes say someone reads this, someone turns this, and so it reaches you.',
    svg:
      pipe('M20 126 H514 q14 0 14 14 V172') +
      `<path d="M150 115 V98" stroke="${INK}" stroke-width="7"/><circle cx="150" cy="76" r="23" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M136 84 a16 16 0 0 1 28 0" stroke="${INK}" stroke-width="2.4"/><path d="M150 80 l10 -13" stroke="var(--wl-water)" stroke-width="3.4"/><circle cx="150" cy="80" r="3" fill="${INK}" stroke="none"/>` +
      `<path d="M352 115 V96" stroke="${INK}" stroke-width="7"/>` + wheel(352, 76) +
      person(112, 264) + person(232, 264) + person(396, 264) +
      `<rect x="244" y="218" width="22" height="28" rx="3" fill="var(--wl-white)" stroke="${INK}" stroke-width="3" transform="rotate(8 255 232)"/><path d="M250 228 h10 M250 235 h10" stroke="var(--wl-water)" stroke-width="2.2" transform="rotate(8 255 232)"/>` +
      `<path class="wl-rundash" d="M528 178 V232" stroke="var(--wl-water)" stroke-width="6"/>` +
      `<path d="M506 208 L512 264 H544 L550 208" fill="var(--wl-glass)" stroke="${INK}" stroke-width="3.5"/><path d="M509 236 L512 262 H544 L547 236 Z" fill="var(--wl-aquifer)" stroke="none"/>` +
      drop(452, 93) +
      hand(10, 40, 'someone reads this', { size: 27 }) +
      hand(262, 40, 'someone turns this', { size: 27 }) +
      hand(594, 294, 'so it reaches you', { size: 27, anchor: 'end' }),
  },
  'learn-from-the-operator': {
    title: 'Learn from the people who run it',
    label: 'A worker in a hard hat points at a treatment basin and says, here is how it works. Three visitors stand listening. A handwritten note says the town is the classroom. A smiling water drop floats in the basin.',
    svg:
      `<path d="M10 265 H590" stroke="${INK}" stroke-width="3"/>` +
      `<rect x="352" y="216" width="228" height="46" fill="var(--wl-aquifer)" stroke="none"/><path d="M352 216 q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 q4 -3 8 -4" stroke="var(--wl-water)" stroke-width="3.5"/>` +
      `<path d="M350 196 V264 H582 V196" stroke="${INK}" stroke-width="5"/>` +
      drop(520, 240, { s: 0.9 }) +
      visitor(70, 264) + visitor(128, 264, { s: 0.86 }) + visitor(184, 264) +
      person(286, 264) + `<path d="M300 232 L344 210" stroke="${INK}" stroke-width="3.5"/>` +
      `<path d="M262 82 h282 a14 14 0 0 1 14 14 v36 a14 14 0 0 1 -14 14 h-222 l-22 26 l4 -26 h-42 a14 14 0 0 1 -14 -14 v-36 a14 14 0 0 1 14 -14 z" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/>` +
      hand(403, 126, "here's how it works", { size: 30, anchor: 'middle', ink: true }) +
      hand(18, 48, 'the town is the classroom', { size: 30 }),
  },

  // There Is No Away
  'before-the-demolition': {
    title: 'Decide before the container is filled',
    label: 'A drawing of a building with a pencil, marked decide here. An arrow leads to the old building frame, then splits two ways: up to a skip marked not here, and down to neat stacks of bricks and beams marked use again, with a smiling water drop sitting on the bricks.',
    svg:
      `<path d="M190 265 H590" stroke="${INK}" stroke-width="3"/>` +
      `<g transform="rotate(-6 92 108)"><rect x="34" y="62" width="116" height="92" rx="4" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M60 136 V96 H124 V136 M60 116 H124 M92 96 V136" stroke="var(--wl-water)" stroke-width="2.6"/><path d="M46 146 H138" stroke="var(--wl-water)" stroke-width="2" stroke-dasharray="3 6"/></g>` +
      `<path d="M168 44 L132 84" stroke="var(--wl-gold)" stroke-width="9"/><path d="M168 44 L132 84" stroke="${INK}" stroke-width="2" stroke-dasharray="1 40"/><path d="M132 84 l-8 14 l14 -8 z" fill="${INK}" stroke="${INK}" stroke-width="2"/>` +
      `<path d="M226 264 V134 H330 V264 M278 134 V264 M226 178 H330 M226 222 H330" stroke="${INK}" stroke-width="4"/><path d="M226 134 H330" stroke="${INK}" stroke-width="7"/>` +
      arrow('M160 124 q26 -14 54 8', '216 134', 38) +
      arrow('M340 152 q36 -40 84 -46', '428 106', -8) + arrow('M340 232 q30 14 62 8', '406 239', -12) +
      `<path d="M440 84 H576 L562 138 H454 Z" fill="var(--wl-pipe-empty)" stroke="${INK}" stroke-width="3.5"/><path d="M432 84 H584" stroke="${INK}" stroke-width="5"/><path d="M474 100 l-4 26 M508 100 v26 M542 100 l4 26" stroke="${INK}" stroke-width="2.4"/>` +
      [0, 1, 2].map((row) => [0, 1, 2].map((col) => `<rect x="${422 + col * 22 + (row % 2 ? 6 : 0)}" y="${250 - row * 13}" width="20" height="11" fill="var(--wl-blush)" stroke="${INK}" stroke-width="2.4"/>`).join('')).join('') +
      `<rect x="506" y="251" width="78" height="10" fill="var(--wl-gold)" stroke="${INK}" stroke-width="2.6"/><rect x="514" y="239" width="66" height="10" fill="var(--wl-gold)" stroke="${INK}" stroke-width="2.6"/>` +
      drop(456, 201, { s: 0.85 }) +
      hand(30, 200, 'decide here', { size: 32 }) +
      hand(508, 64, 'not here', { size: 32, anchor: 'middle' }) +
      hand(594, 222, 'use again', { size: 30, anchor: 'end' }),
  },
  'a-real-next-destination': {
    title: 'A real next destination',
    label: 'Three stops joined by a pipe, each with a worker in a hard hat beside it: a bin of food scraps marked what arrives, a tank marked how it is processed, and a plant growing in soil marked where it goes next.',
    svg:
      `<g transform="translate(0 -34)">` +
      `<path d="M10 265 H590" stroke="${INK}" stroke-width="3"/>` +
      pipe('M96 232 H236') + pipe('M364 232 H494') +
      `<path d="M30 196 h70 l-9 68 h-52 z" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M24 194 h82" stroke="${INK}" stroke-width="5"/><circle cx="52" cy="184" r="9" fill="var(--wl-blush)" stroke="${INK}" stroke-width="2.6"/><path d="M52 175 q4 -8 10 -8" stroke="var(--wl-root)" stroke-width="2.6"/><path d="M68 190 q10 -16 22 -4" fill="var(--wl-gold)" stroke="${INK}" stroke-width="2.6"/>` +
      `<path d="M236 264 V204 q64 -62 128 0 V264 Z" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M236 214 H364" stroke="${INK}" stroke-width="2.6"/>` +
      `<circle class="wl-pulse" cx="270" cy="244" r="6" fill="var(--wl-aquifer)" stroke="${INK}" stroke-width="2"/><circle class="wl-pulse wl-late" cx="300" cy="232" r="8" fill="var(--wl-aquifer)" stroke="${INK}" stroke-width="2"/><circle class="wl-pulse" cx="332" cy="246" r="5" fill="var(--wl-aquifer)" stroke="${INK}" stroke-width="2"/>` +
      `<path d="M494 264 q46 -34 96 0 z" fill="var(--wl-soil-2)" stroke="${INK}" stroke-width="3.5"/>` +
      `<g class="wl-sway"><path d="M542 246 V196" stroke="var(--wl-root)" stroke-width="4"/><path d="M542 214 q-24 -4 -26 -24 q22 0 26 24 z M542 204 q22 -8 22 -28 q-22 4 -22 28 z" fill="var(--wl-leaf)" stroke="${INK}" stroke-width="2.6"/></g>` +
      person(140, 264) + person(392, 264) + person(470, 264) +
      hand(16, 150, 'what arrives', { size: 28 }) +
      hand(300, 114, "how it's processed", { size: 28, anchor: 'middle' }) +
      hand(594, 150, 'where it goes next', { size: 28, anchor: 'end' }) +
      `</g>`,
  },
};
