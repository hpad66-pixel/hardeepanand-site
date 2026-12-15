import fs from 'node:fs';
import sharp from 'sharp';

// Figures for "What's Voluntary Is Voluntary" (US-CONTENT-011).
// Every number drawn here comes from the article's checked sources.
const out = 'public/images/articles/whats-voluntary-is-voluntary';
fs.mkdirSync(out, { recursive: true });

const C = {
  paper: 'var(--surface,#f5f3ed)',
  ink: 'var(--text,#092b3e)',
  muted: 'var(--text-dim,#52616a)',
  line: 'var(--line,#d4d9d7)',
  blue: 'var(--figure-accent,#174bc5)',
  deep: 'var(--figure-deep,var(--deep,#092b3e))',
  onDeep: 'var(--figure-on-deep,#f5f3ed)',
  softOnDeep: 'var(--figure-soft-on-deep,#bed0dc)',
  tint: 'var(--figure-tint,#edf2f3)',
};

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const font = serif => `font-family:var(${serif ? "--font-display,'Newsreader',Georgia,serif" : "--font-body,'Inter',Arial,sans-serif"})`;
const text = (x, y, rows, { size = 16, color = C.ink, anchor = 'middle', serif = false, weight = 400, gap = 1.25, italic = false, halo = false } = {}) => {
  const list = Array.isArray(rows) ? rows : [rows];
  const [first, ...rest] = list;
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="${weight}"${italic ? ' font-style="italic"' : ''}${halo ? ` stroke="${C.paper}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"` : ''} style="fill:${color};${font(serif)};letter-spacing:0">${esc(first)}${rest.map(row => `<tspan x="${x}" dy="${Math.round(size * gap)}">${esc(row)}</tspan>`).join('')}</text>`;
};
const box = (x, y, w, h, { fill = C.paper, stroke = C.line, rx = 14, dash = false } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
const line = (d, { color = C.blue, width = 2.6, arrow = '', delay = 0 } = {}) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="vs-motion gv-draw" style="animation-delay:${delay}s"${arrow ? ` marker-end="url(#${arrow})"` : ''}/>`;
const reveal = (body, delay = 0) => `<g class="vs-motion gv-reveal" style="animation-delay:${delay}s">${body}</g>`;
const fade = (body, delay = 0) => `<g class="vs-motion gv-fade" style="animation-delay:${delay}s">${body}</g>`;
const pulse = (body, delay = 0) => `<g class="vs-motion gv-pulse" style="animation-delay:${delay}s">${body}</g>`;
const rise = (body, delay = 0) => `<g class="vs-motion gv-rise" style="animation-delay:${delay}s">${body}</g>`;
const marker = id => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" orient="auto"><path d="M1 1 L9 5 L1 9 Z" fill="${C.blue}"/></marker>`;

const style = `<style>
.voluntary-graphic{--figure-tint:color-mix(in srgb,var(--surface,#f5f3ed) 90%,var(--figure-accent,#174bc5) 10%)}
.gv-draw{stroke-dasharray:1;stroke-dashoffset:0;animation:gv-draw 2.2s ease both}
.gv-reveal{opacity:1;animation:gv-reveal .9s ease both;transform-box:fill-box;transform-origin:center}
.gv-fade{animation:gv-fade 1s ease both}
.gv-pulse{animation:gv-pulse 1.6s ease both;transform-box:fill-box;transform-origin:center}
.gv-rise{animation:gv-rise 1.8s ease-in-out both;transform-box:fill-box}
@keyframes gv-draw{0%,12%{stroke-dashoffset:1}82%,100%{stroke-dashoffset:0}}
@keyframes gv-reveal{0%{opacity:.08;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes gv-fade{0%{opacity:0}100%{opacity:1}}
@keyframes gv-pulse{0%{opacity:.45;transform:scale(.98)}35%,100%{opacity:1;transform:scale(1)}}
@keyframes gv-rise{0%{opacity:.25;transform:translateY(9px)}100%{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.vs-motion{animation:none!important}}
</style>`;

function svg({ id, width, height, title, desc, body }) {
  return `<svg id="${id}" class="systems-graphic voluntary-graphic" xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-title ${id}-desc" style="font-family:var(--font-body,Inter,Arial,sans-serif)">${style}<title id="${id}-title">${esc(title)}</title><desc id="${id}-desc">${esc(desc)}</desc><defs>${marker(`${id}-arrow`)}</defs>${body}</svg>`;
}

const limestone = (x0, x1, y0, y1, step = 38) => {
  let dots = '';
  for (let y = y0 + 16, row = 0; y < y1 - 8; y += 24, row += 1) {
    for (let x = x0 + 14 + (row % 2) * (step / 2); x < x1 - 6; x += step) dots += `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="${C.muted}" stroke-opacity="0.35"/>`;
  }
  return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${C.tint}"/>${dots}`;
};
const grass = (x0, x1, y) => {
  let d = '';
  for (let x = x0; x <= x1; x += 13) d += `M${x} ${y} l-4 -11 M${x} ${y} l0 -14 M${x} ${y} l4 -11 `;
  return `<path d="${d}" stroke="${C.muted}" stroke-width="1.4" stroke-linecap="round" fill="none"/>`;
};
const house = (x, y, w = 26) => `<path d="M${x} ${y} h${w} v-17 l-${w / 2} -11 l-${w / 2} 11 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.4" stroke-linejoin="round"/>`;

// Fig. 01: two notices, same week. The weather sets its own deadline; the G20 text is voluntary by design.
function twoNotices(mobile = false) {
  const w = mobile ? 380 : 820;
  const shot = mobile ? { x: 60, y: 16, w: 260, h: 358 } : { x: 270, y: 16, w: 280, h: 385 };
  const drop = shot.y + shot.h + 62;
  const h = (mobile ? 540 : 330) + drop;
  const id = `gv-notices-${mobile ? 'm' : 'w'}`;
  const warn = (x, y, s = 1) => `<path d="M${x} ${y - 16 * s} L${x + 18 * s} ${y + 14 * s} L${x - 18 * s} ${y + 14 * s} Z" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x} ${y - 5 * s} V${y + 4 * s}" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x}" cy="${y + 9 * s}" r="1.7" fill="${C.ink}"/>`;
  // The real alert first, as proof; the two tiles sit below it.
  const photo = fade(`<clipPath id="${id}-shot"><rect x="${shot.x}" y="${shot.y}" width="${shot.w}" height="${shot.h}" rx="18"/></clipPath><image href="/images/articles/whats-voluntary-is-voluntary/phone-alert.jpg" x="${shot.x}" y="${shot.y}" width="${shot.w}" height="${shot.h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}-shot)"/><rect x="${shot.x}" y="${shot.y}" width="${shot.w}" height="${shot.h}" rx="18" fill="none" stroke="${C.line}" stroke-width="1.5"/>` + text(shot.x + shot.w / 2, shot.y + shot.h + 24, ['The alert on my phone', '1:13 AM EST, December 15'], { size: 13, color: C.muted, gap: 1.35 }), 0);
  let b = '';
  if (mobile) {
    b += reveal(box(20, 20, 340, 200, { stroke: C.ink }) + text(84, 66, '1:13 AM · National Weather Service', { size: 13, color: C.muted, anchor: 'start' }) + text(44, 116, 'Tornado warning', { size: 22, weight: 700, anchor: 'start' }) + text(44, 148, 'Take shelter now.', { size: 18, serif: true, anchor: 'start' }) + text(44, 186, ['Radar-indicated rotation', 'over Hollywood, Broward'], { size: 13, color: C.muted, anchor: 'start', gap: 1.3 }), 0);
    b += pulse(warn(56, 62, 0.8), 0.3);
    b += fade(text(190, 250, 'Nature sets the deadline', { size: 14, weight: 700 }), 1.4);
    b += reveal(box(20, 272, 340, 210, { fill: C.tint, stroke: C.line, dash: true }) + text(44, 312, 'September · G20, Houston', { size: 13, color: C.muted, anchor: 'start' }) + text(44, 358, 'Water Reuse Initiative', { size: 20, weight: 700, anchor: 'start' }) + text(44, 394, ['“voluntary, non-prescriptive,', 'and non-normative”'], { size: 16, serif: true, anchor: 'start', gap: 1.35 }) + text(44, 456, 'How it describes itself', { size: 13, color: C.muted, anchor: 'start' }), 0.9);
    b += fade(text(190, 512, 'Voluntary by design', { size: 14, weight: 700, color: C.muted }), 1.8);
  } else {
    b += reveal(box(30, 30, 360, 230, { stroke: C.ink }) + text(120, 74, '1:13 AM · National Weather Service', { size: 13, color: C.muted, anchor: 'start' }) + text(60, 132, 'Tornado warning', { size: 26, weight: 700, anchor: 'start' }) + text(60, 168, 'Take shelter now.', { size: 20, serif: true, anchor: 'start' }) + text(60, 216, ['Radar-indicated rotation', 'over Hollywood, Broward'], { size: 13, color: C.muted, anchor: 'start', gap: 1.3 }), 0);
    b += pulse(warn(84, 68), 0.3);
    b += reveal(box(430, 30, 360, 230, { fill: C.tint, stroke: C.line, dash: true }) + text(460, 74, 'September · G20, Houston', { size: 13, color: C.muted, anchor: 'start' }) + text(460, 132, 'Water Reuse Initiative', { size: 24, weight: 700, anchor: 'start' }) + text(460, 168, ['“voluntary, non-prescriptive,', 'and non-normative”'], { size: 18, serif: true, anchor: 'start', gap: 1.35 }) + text(460, 236, 'How it describes itself', { size: 13, color: C.muted, anchor: 'start' }), 0.9);
    b += fade(text(210, 298, 'Nature sets the deadline', { size: 16, weight: 700 }), 1.4);
    b += fade(text(610, 298, 'Voluntary by design', { size: 16, weight: 700, color: C.muted }), 1.8);
  }
  b = photo + `<g transform="translate(0 ${drop})">${b}</g>`;
  return svg({ id, width: w, height: h, title: 'Two notices: one from the weather, one from the G20', desc: 'Top: a screenshot of the emergency alert on the author’s phone. It reads: National Weather Service, tornado warning in this area until 1:30 AM EST, take shelter now, above a map of the alert area around Hollywood and Fort Lauderdale. Below it, two tiles. Left: the National Weather Service tornado warning issued at 1:13 AM on December 15, 2026, for southern Broward County: take shelter now, radar-indicated rotation over Hollywood. Labeled: nature sets the deadline. Right: the September 2026 G20 Water Reuse Initiative from Houston, which describes itself as voluntary, non-prescriptive and non-normative. Labeled: voluntary by design.', body: b });
}

// Fig. 02: one county, one water, one connected system. A schematic block:
// political lines on the surface, one aquifer underneath, all of it reaching the bay.
function ground(mobile = false) {
  const w = mobile ? 380 : 820;
  const h = mobile ? 636 : 640;
  const id = `gv-ground-${mobile ? 'm' : 'w'}`;
  const a = `${id}-arrow`;
  const g = mobile
    ? { ox: 20, oy: 210, W: 290, D: 90, skew: 50, H: 120 }
    : { ox: 40, oy: 156, W: 620, D: 150, skew: 110, H: 170 };
  const P = (u, v) => [+(g.ox + g.skew * (1 - v) + g.W * u).toFixed(1), +(g.oy + g.D * v).toFixed(1)];
  const poly = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ') + ' Z';
  const front = g.oy + g.D;
  const bottom = front + g.H;
  const xAt = u => +(g.ox + g.W * u).toFixed(1);
  const rows = mobile
    ? [[0.2, 0.33, 0.45, 0.6, 0.78], [0.2, 0.3, 0.47, 0.64, 0.78], [0.2, 0.36, 0.5, 0.62, 0.78]]
    : [[0.2, 0.28, 0.37, 0.45, 0.53, 0.6, 0.69, 0.78], [0.2, 0.31, 0.38, 0.48, 0.55, 0.64, 0.71, 0.78], [0.2, 0.27, 0.36, 0.43, 0.52, 0.61, 0.68, 0.78]];
  const vBreaks = [0, 0.34, 0.66, 1];
  let b = '';

  // Surface: Everglades, a patchwork of municipalities and unincorporated areas, the bay.
  let surface = `<path d="${poly([P(0, 0), P(0.2, 0), P(0.2, 1), P(0, 1)])}" fill="${C.tint}"/>`;
  let marks = '';
  for (let u = 0.03; u < 0.19; u += mobile ? 0.05 : 0.035) for (const v of [0.14, 0.6, 0.82]) { const [x, y] = P(u, v); marks += `M${x - 5} ${y} h10 M${x - 3} ${y} v-4 M${x} ${y} v-6 M${x + 3} ${y} v-4 `; }
  surface += `<path d="${marks}" stroke="${C.muted}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`;
  const fills = [[C.paper, 1], [C.line, 0.55], [C.tint, 1]];
  let cells = '';
  rows.forEach((breaks, r) => {
    for (let c = 0; c < breaks.length - 1; c += 1) {
      const [fill, op] = fills[(r + c * 2) % 3];
      cells += `<path d="${poly([P(breaks[c], vBreaks[r]), P(breaks[c + 1], vBreaks[r]), P(breaks[c + 1], vBreaks[r + 1]), P(breaks[c], vBreaks[r + 1])])}" fill="${fill}" fill-opacity="${op}" stroke="${C.ink}" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="4 3"/>`;
    }
  });
  surface += cells;
  surface += `<path d="${poly([P(0.78, 0), P(1, 0), P(1, 1), P(0.78, 1)])}" fill="${C.blue}" fill-opacity="0.24"/>`;
  let waves = '';
  for (const [u, v] of [[0.84, 0.25], [0.92, 0.45], [0.85, 0.7], [0.93, 0.85]]) { const [x, y] = P(u, v); waves += `M${x} ${y} q5 -4 10 0 q5 4 10 0 `; }
  surface += `<path d="${waves}" stroke="${C.blue}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  surface += `<path d="${poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)])}" fill="none" stroke="${C.muted}" stroke-width="1.2"/>`;

  // Underground: porous limestone, one aquifer, no lines. Right face carries the bay down.
  const [frx, fry] = P(1, 1);
  const [brx, bry] = P(1, 0);
  let under = limestone(g.ox, xAt(1), front, bottom, mobile ? 30 : 38);
  const bayX = xAt(0.78);
  under += `<path d="M${bayX} ${front} H${frx} V${front + (mobile ? 30 : 46)} C${frx - 40} ${front + (mobile ? 28 : 44)} ${bayX + 30} ${front + 26} ${bayX + 4} ${front + 4} Z" fill="${C.blue}" fill-opacity="0.24"/>`;
  under += `<path d="M${frx} ${fry} L${brx} ${bry} V${bry + g.H} L${frx} ${fry + g.H} Z" fill="${C.line}" fill-opacity="0.55" stroke="${C.muted}" stroke-width="1"/>`;
  under += `<path d="M${frx} ${fry} L${brx} ${bry} V${bry + (mobile ? 30 : 46)} L${frx} ${fry + (mobile ? 30 : 46)} Z" fill="${C.blue}" fill-opacity="0.24"/>`;
  under += `<rect x="${g.ox}" y="${front}" width="${g.W}" height="${g.H}" fill="none" stroke="${C.muted}" stroke-width="1.2"/>`;
  under += `<path d="M${g.ox} ${front + 12} H${bayX}" stroke="${C.blue}" stroke-width="1.4" stroke-dasharray="6 6" fill="none"/>`;
  let stubs = '';
  for (const u of rows[2].slice(0, -1)) stubs += `<path d="M${xAt(u)} ${front} V${front + 16}" stroke="${C.ink}" stroke-opacity="0.6" stroke-width="1.3" stroke-dasharray="3 3"/><path d="M${xAt(u) - 4} ${front + 19} h8" stroke="${C.ink}" stroke-opacity="0.6" stroke-width="1.3"/>`;

  b += fade(under, 0) + fade(surface, 0.2) + fade(stubs, 0.6);

  // Canals cross city lines on their way to the bay.
  [0.18, 0.5, 0.82].forEach((v, i) => {
    const pts = [[0.03, v], [0.2, v + 0.03], [0.36, v - 0.02], [0.52, v + 0.02], [0.66, v - 0.02], [0.79, v + 0.01]].map(([u, vv]) => P(u, vv));
    b += line(pts.map(([x, y], j) => `${j ? 'L' : 'M'}${x} ${y}`).join(' '), { delay: 0.7 + i * 0.25, width: mobile ? 2.2 : 2.8 });
  });

  // Groundwater moves under every line toward the bay.
  const flowY = mobile ? [front + 62, front + 90] : [front + 62, front + 102];
  flowY.forEach((y, i) => {
    const end = mobile ? [frx - 18, front + 20] : [frx - 34, front + 24];
    b += line(`M${g.ox + 16} ${y} C${g.ox + g.W * 0.35} ${y} ${g.ox + g.W * 0.6} ${y + 6} ${bayX - 10} ${y - 10} S${end[0] - 10} ${end[1] + 14} ${end[0]} ${end[1]}`, { arrow: a, delay: 1.5 + i * 0.3, width: mobile ? 2.6 : 3.2 });
  });
  b += rise(`<path d="M${frx} ${fry - 5} L${brx} ${bry - 5} V${bry} L${frx} ${fry} Z" fill="${C.blue}" fill-opacity="0.3"/>`, 2.6);

  if (mobile) {
    b += reveal(box(20, 16, 340, 58, { stroke: C.ink }) + text(190, 40, '34 municipalities', { size: 17, weight: 700 }) + text(190, 60, '+ unincorporated Miami-Dade', { size: 13, color: C.muted }), 0.3);
    b += reveal(box(20, 86, 162, 70, { stroke: C.blue }) + text(101, 112, 'Canals', { size: 16, weight: 700 }) + text(101, 132, 'cross city lines', { size: 13, color: C.muted }), 0.9);
    b += reveal(box(198, 86, 162, 70, { fill: C.tint, stroke: C.blue }) + text(279, 108, 'Biscayne Bay', { size: 16, weight: 700 }) + text(279, 127, ['fed by canals', 'and groundwater'], { size: 13, color: C.muted, gap: 1.2 }), 1.2);
    b += `<path d="M190 74 L${P(0.42, 0.3).join(' ')}" stroke="${C.ink}" stroke-opacity="0.5" stroke-width="1.2" fill="none"/>`;
    b += `<path d="M80 156 L${P(0.1, 0.18).join(' ')}" stroke="${C.blue}" stroke-width="1.2" fill="none"/>`;
    b += `<path d="M300 156 L${P(0.9, 0.3).join(' ')}" stroke="${C.blue}" stroke-width="1.2" fill="none"/>`;
    b += fade(text(150, front + 38, 'City lines stop at the surface', { size: 13, color: C.ink, serif: true, italic: true, halo: true }), 1.0);
    b += reveal(box(40, 440, 300, 58, { fill: C.paper, stroke: C.blue }) + text(190, 464, 'Biscayne Aquifer', { size: 16, weight: 700 }) + text(190, 485, 'one water under every city', { size: 13, color: C.muted }), 2.0);
    b += reveal(box(20, 516, 340, 70, { fill: C.tint }) + text(190, 542, 'Sea level rise, from 2000', { size: 15, weight: 700 }) + text(190, 564, '2040: 10 to 17 in · 2070: 21 to 54 in', { size: 14, color: C.muted }), 2.5);
    b += fade(text(190, 616, 'Schematic, not a map or to scale', { size: 13, color: C.muted }), 1.0);
    b += fade(text(...P(0.13, 0.36), 'Everglades', { size: 13, color: C.ink, weight: 700, halo: true }), 1.0);
  } else {
    b += reveal(box(270, 20, 280, 76, { stroke: C.ink }) + text(410, 50, '34 municipalities', { size: 20, weight: 700 }) + text(410, 76, '+ unincorporated Miami-Dade', { size: 14, color: C.muted }), 0.3);
    b += reveal(box(20, 20, 200, 76, { stroke: C.blue }) + text(120, 50, 'Canals', { size: 19, weight: 700 }) + text(120, 76, 'cross city lines', { size: 14, color: C.muted }), 0.9);
    b += reveal(box(600, 20, 200, 76, { fill: C.tint, stroke: C.blue }) + text(700, 48, 'Biscayne Bay', { size: 19, weight: 700 }) + text(700, 70, ['fed by canals', 'and groundwater'], { size: 13, color: C.muted, gap: 1.2 }), 1.2);
    b += `<path d="M410 96 L${P(0.46, 0.3).join(' ')}" stroke="${C.ink}" stroke-opacity="0.5" stroke-width="1.3" fill="none"/>`;
    b += `<path d="M120 96 L${P(0.1, 0.18).join(' ')}" stroke="${C.blue}" stroke-width="1.3" fill="none"/>`;
    b += `<path d="M700 96 L${P(0.9, 0.3).join(' ')}" stroke="${C.blue}" stroke-width="1.3" fill="none"/>`;
    b += fade(text(200, front + 40, 'City lines stop at the surface', { size: 14, color: C.ink, serif: true, italic: true, halo: true }), 1.0);
    b += reveal(box(190, front + 116, 280, 46, { fill: C.paper, stroke: C.blue }) + text(330, front + 145, 'Biscayne Aquifer: one water', { size: 16, weight: 700 }), 2.0);
    b += reveal(box(230, 500, 360, 92, { fill: C.tint }) + text(410, 530, 'Sea level rise, from 2000', { size: 18, weight: 700 }) + text(410, 556, ['2040: 10 to 17 inches', '2070: 21 to 54 inches'], { size: 13, color: C.muted, gap: 1.3 }), 2.5);
    b += fade(text(410, 622, 'Schematic, not a map or to scale', { size: 12, color: C.muted }), 1.0);
    b += fade(text(...P(0.1, 0.36), 'Everglades', { size: 13, color: C.ink, weight: 700, halo: true }), 1.0);
  }
  return svg({ id, width: w, height: h, title: 'One county, one water, one connected system', desc: 'Schematic block of Miami-Dade, not a map. On the surface, the Everglades to the west, a patchwork of 34 municipalities and unincorporated areas drawn with dashed city lines, and Biscayne Bay to the east. Canals cross city lines on their way to the bay. Underneath, the city lines stop at the surface: one porous limestone aquifer, the Biscayne Aquifer, carries groundwater slowly east-southeast under every city, toward the coast and the bay. A card gives the regional sea level rise planning ranges (10 to 17 inches by 2040, 21 to 54 inches by 2070, above the 2000 level).', body: b });
}

// Fig. 03: the August 2020 fish kill as a convergence of the conditions the county lists.
function fishKill(mobile = false) {
  const w = mobile ? 380 : 820;
  const h = mobile ? 650 : 410;
  const id = `gv-fish-${mobile ? 'm' : 'w'}`;
  const a = `${id}-arrow`;
  const factors = ['Very low tides', 'Light winds', 'Poor circulation', 'High temperatures', 'Stormwater discharges'];
  let b = '';
  if (mobile) {
    factors.forEach((f, i) => {
      const y = 20 + i * 54;
      b += reveal(box(40, y, 300, 44) + text(190, y + 28, f, { size: 16, weight: 700 }), i * 0.3);
    });
    b += fade(text(190, 304, '+', { size: 22, color: C.blue, weight: 700 }), 1.5);
    b += reveal(box(40, 316, 300, 72, { stroke: C.blue }) + text(190, 346, 'Already vulnerable', { size: 18, weight: 700 }) + text(190, 370, 'nutrient pollution · seagrass loss', { size: 13, color: C.muted }), 1.7);
    b += line('M190 392 V416', { arrow: a, delay: 2.0 });
    b += reveal(box(40, 420, 300, 84, { fill: C.tint, stroke: C.blue }) + text(190, 456, 'Northern bay', { size: 22, serif: true }) + text(190, 482, 'Biscayne Bay · August 2020', { size: 14, color: C.muted }), 2.3);
    b += line('M190 508 V534', { arrow: a, delay: 2.6 });
    b += pulse(box(40, 540, 300, 84, { fill: C.deep, stroke: C.deep }) + text(190, 576, 'Fish kill', { size: 24, color: C.onDeep, serif: true }) + text(190, 602, 'all at once', { size: 14, color: C.softOnDeep }), 2.9);
  } else {
    factors.forEach((f, i) => {
      const y = 24 + i * 62;
      b += reveal(box(30, y, 230, 50) + text(145, y + 31, f, { size: 16, weight: 700 }), i * 0.3);
      b += line(`M262 ${y + 25} C300 ${y + 25} 304 190 336 190`, { arrow: a, delay: 0.3 + i * 0.3 });
    });
    b += reveal(box(340, 140, 200, 100, { fill: C.tint, stroke: C.blue }) + text(440, 180, 'Northern bay', { size: 22, serif: true }) + text(440, 206, ['Biscayne Bay', 'August 2020'], { size: 14, color: C.muted, gap: 1.3 }), 1.9);
    b += reveal(box(340, 300, 450, 84, { stroke: C.blue }) + text(565, 334, 'Already vulnerable', { size: 18, weight: 700 }) + text(565, 360, 'nutrient pollution · seagrass loss', { size: 14, color: C.muted }), 1.6);
    b += line('M440 298 V246', { arrow: a, delay: 2.1 });
    b += line('M542 190 H594', { arrow: a, delay: 2.5 });
    b += pulse(box(600, 140, 190, 100, { fill: C.deep, stroke: C.deep }) + text(695, 182, 'Fish kill', { size: 24, color: C.onDeep, serif: true }) + text(695, 210, 'all at once', { size: 13, color: C.softOnDeep }), 2.8);
  }
  return svg({ id, width: w, height: h, title: 'The August 2020 fish kill: one event, many causes', desc: 'Very low tides, light winds, poor circulation, high temperatures and large stormwater discharges, in a part of Biscayne Bay already vulnerable to nutrient pollution and seagrass loss, converge on the August 2020 fish kill in the northern bay. The factors are those Miami-Dade County lists; they are not ranked or measured.', body: b });
}

// Fig. 04: what the G20 Water Reuse Initiative text says, and what it leaves out.
function wordLedger(mobile = false) {
  const w = mobile ? 380 : 820;
  const h = mobile ? 680 : 430;
  const id = `gv-words-${mobile ? 'm' : 'w'}`;
  const inText = ['“clean water for all”', '“voluntary”', '“non-prescriptive”', '“non-normative”', '“encourage” on finance'];
  const missing = ['accountability', 'targets', 'metrics', 'reporting'];
  const absent = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${C.muted}" stroke-width="1.6"/><path d="M${x - 5.5} ${y + 5.5} L${x + 5.5} ${y - 5.5}" stroke="${C.muted}" stroke-width="1.6"/>`;
  let b = '';
  if (mobile) {
    b += reveal(box(20, 16, 340, 330, { fill: C.tint, stroke: C.blue }) + text(190, 50, 'In the text', { size: 22, serif: true, color: C.blue }), 0);
    inText.forEach((t, i) => { const y = 70 + i * 52; b += reveal(box(45, y, 290, 42, { rx: 21 }) + text(190, y + 27, t, { size: 16, serif: true }), 0.3 + i * 0.25); });
    b += line('M144 155 H236', { width: 3, delay: 1.2 });
    b += reveal(box(20, 370, 340, 290, { stroke: C.line, dash: true }) + text(190, 406, 'Not in the text', { size: 22, serif: true, color: C.muted }), 1.8);
    missing.forEach((t, i) => { const y = 428 + i * 56; b += reveal(box(45, y, 290, 42, { rx: 21, dash: true }) + text(190, y + 27, t, { size: 16, color: C.muted }), 2.1 + i * 0.25); b += fade(absent(70, y + 21), 2.2 + i * 0.25); });
  } else {
    b += reveal(box(30, 20, 360, 390, { fill: C.tint, stroke: C.blue }) + text(210, 60, 'In the text', { size: 24, serif: true, color: C.blue }), 0);
    inText.forEach((t, i) => { const y = 84 + i * 62; b += reveal(box(60, y, 300, 46, { rx: 23 }) + text(210, y + 30, t, { size: 18, serif: true }), 0.3 + i * 0.25); });
    b += line('M157 182 H263', { width: 3, delay: 1.2 });
    b += reveal(box(430, 20, 360, 390, { stroke: C.line, dash: true }) + text(610, 60, 'Not in the text', { size: 24, serif: true, color: C.muted }), 1.7);
    missing.forEach((t, i) => { const y = 90 + i * 62; b += reveal(box(460, y, 300, 46, { rx: 23, dash: true }) + text(610, y + 30, t, { size: 17, color: C.muted }), 2.0 + i * 0.25); b += fade(absent(486, y + 23), 2.1 + i * 0.25); });
  }
  return svg({ id, width: w, height: h, title: 'What the G20 Water Reuse Initiative says, and what it leaves out', desc: 'Words in the September 2026 G20 Water Reuse Initiative text: committed to clean water for all; voluntary, underlined; non-prescriptive; non-normative; and encourage, on finance. Words not in the text: accountability, targets, metrics and reporting.', body: b });
}

// Fig. 06: two lanes of time. County decrees bind; global commitments stay voluntary.
function timeline(mobile = false) {
  const id = `gv-time-${mobile ? 'm' : 'w'}`;
  const a = `${id}-arrow`;
  let b = '';
  if (mobile) {
    const w = 380;
    const h = 840;
    b += fade(text(95, 26, 'Global · optional', { size: 13, weight: 700, color: C.blue }) + text(285, 26, 'Miami-Dade · binding', { size: 13, weight: 700, color: C.ink }), 0);
    b += line('M190 44 V806', { color: C.line, width: 2, delay: 0 });
    const events = [
      ['county', 44, 76, '1994 and 1995', ['first two decrees']],
      ['global', 132, 76, '1997', ['Kyoto adopted']],
      ['global', 220, 76, '2011', ['Canada gives notice']],
      ['county', 308, 92, '2013', ['third decree', '$1.6 billion']],
      ['global', 412, 92, '2015', ['Paris: each sets', 'its own target']],
      ['county', 516, 92, '2025', ['outfall law:', 'reuse deadline']],
      ['global', 620, 92, '2026', ['G20 water reuse', '“voluntary”']],
      ['county', 724, 92, '2027', ['compliance date', 'latest schedule']],
    ];
    events.forEach(([lane, y, bh, year, rows], i) => {
      const left = lane === 'global';
      const x = left ? 14 : 204;
      const cx = x + 81;
      const cy = y + 30;
      b += pulse(`<circle cx="190" cy="${cy}" r="7" fill="${left ? C.paper : C.blue}" stroke="${C.blue}" stroke-width="2.4"/>`, 0.4 + i * 0.4);
      b += `<path d="M${left ? 176 : 204} ${cy} H${left ? 183 : 197}" stroke="${C.blue}" stroke-width="2"/>`;
      b += reveal(box(x, y, 162, bh, { fill: left ? C.paper : C.tint, stroke: left ? C.line : C.blue, dash: left }) + text(cx, y + 30, year, { size: 17, weight: 700 }) + text(cx, y + 52, rows, { size: 13, color: C.muted, gap: 1.3 }), 0.5 + i * 0.4);
    });
    return svg({ id, width: w, height: h, title: 'Two timelines: binding at home, optional between nations', desc: 'Events in order, not to scale. Miami-Dade: first two consent decrees in 1994 and 1995, a third decree in 2013 for 1.6 billion dollars, the end-2025 deadline in the Florida outfall law, including water reuse, and a 2027 compliance date in the latest posted schedule. Global: Kyoto adopted in 1997, Canada gives notice of withdrawal in 2011, the Paris Agreement of 2015 lets each country set its own target, the voluntary G20 Water Reuse Initiative in 2026.', body: b });
  }
  const w = 820;
  const h = 470;
  const X = year => 60 + (year - 1990) * 18;
  b += fade(text(60, 28, 'Global: optional, and free to leave', { size: 13, weight: 700, color: C.blue, anchor: 'start' }) + text(60, 456, 'Miami-Dade: binding, by court or law', { size: 13, weight: 700, color: C.ink, anchor: 'start' }), 0);
  b += line(`M${X(1990)} 230 H${X(2030)}`, { color: C.line, width: 2, delay: 0 });
  for (let y = 1990; y <= 2030; y += 5) b += fade(`<path d="M${X(y)} 224 V236" stroke="${C.muted}" stroke-width="1.2"/>` + text(X(y), 254, String(y), { size: 12, color: C.muted }), 0.2);
  b += `<path d="M${X(1990)} 150 H${X(2030)}" stroke="${C.line}" stroke-width="1.5" stroke-dasharray="4 6" fill="none"/>`;
  b += `<path d="M${X(1990)} 310 H${X(2030)}" stroke="${C.blue}" stroke-width="2.2" fill="none"/>`;
  const global = [[1997, 110, 152, 72, '1997', ['Kyoto adopted']], [2011, 300, 160, 72, '2011', ['Canada gives notice']], [2015, 468, 140, 88, '2015', ['Paris: each sets', 'its own target']], [2026, 618, 178, 88, '2026', ['G20 water reuse', '“voluntary”']]];
  global.forEach(([year, x, bw, bh, label, rows], i) => {
    const cx = x + bw / 2;
    b += pulse(`<circle cx="${X(year)}" cy="150" r="7" fill="${C.paper}" stroke="${C.blue}" stroke-width="2.4"/>`, 0.8 + i * 0.7);
    b += `<path d="M${cx} ${46 + bh} L${X(year)} 143" stroke="${C.line}" stroke-width="1.5" fill="none"/>`;
    b += reveal(box(x, 46, bw, bh, { stroke: C.line, dash: true }) + text(cx, 74, label, { size: 18, weight: 700 }) + text(cx, 98, rows, { size: 13, color: C.muted, gap: 1.3 }), 0.9 + i * 0.7);
  });
  const county = [[1994.5, 60, 170, 72, '1994 and 1995', ['first two decrees']], [2013, 380, 150, 88, '2013', ['third decree', '$1.6 billion']], [2025, 538, 124, 88, '2025', ['outfall law:', 'reuse deadline']], [2027, 670, 132, 88, '2027', ['compliance date', 'latest schedule']]];
  county.forEach(([year, x, bw, bh, label, rows], i) => {
    const cx = x + bw / 2;
    b += pulse(`<circle cx="${X(year)}" cy="310" r="7" fill="${C.blue}" stroke="${C.blue}" stroke-width="2.4"/>`, 0.5 + i * 0.7);
    b += `<path d="M${X(year)} 317 L${cx} 336" stroke="${C.blue}" stroke-width="1.5" fill="none"/>`;
    b += reveal(box(x, 336, bw, bh, { fill: C.tint, stroke: C.blue }) + text(cx, 364, label, { size: 17, weight: 700 }) + text(cx, 388, rows, { size: 13, color: C.muted, gap: 1.3 }), 0.6 + i * 0.7);
  });
  return svg({ id, width: w, height: h, title: 'Two timelines: binding at home, optional between nations', desc: 'A timeline from 1990 to 2030. Miami-Dade lane: first two consent decrees in 1994 and 1995, a third decree in 2013 for 1.6 billion dollars, the end-2025 deadline in the Florida outfall law, including water reuse, and a September 2027 compliance date in the latest posted schedule. Global lane, optional to join and free to leave: Kyoto adopted in 1997, Canada gives notice of withdrawal in 2011, the Paris Agreement of 2015 lets each country set its own target, the voluntary G20 Water Reuse Initiative in 2026.', body: b });
}

// Fig. 05: two ledgers, one bay. What must be fixed is counted in court; what the bay supports, in a study.
function twoLedgers(mobile = false) {
  const w = mobile ? 380 : 820;
  const h = mobile ? 812 : 490;
  const id = `gv-ledgers-${mobile ? 'm' : 'w'}`;
  const a = `${id}-arrow`;
  const fix = ['Consent decrees since 1994', '$1.6 billion, 82 projects', 'Court-entered deadlines', 'Public status reports'];
  const bay = ['$64 billion in output', '448,000 jobs', '$4 billion in tax revenue', '19% of the county economy'];
  const pad = mobile ? 16 : 24;
  const col = (x, y, cw, ch, title, sub, rows, deep, start, rowStep, rowH, size) => {
    let s = reveal(box(x, y, cw, ch, { fill: deep ? C.deep : C.paper, stroke: deep ? C.deep : C.blue }) + text(x + cw / 2, y + 40, title, { size: 22, serif: true, color: deep ? C.onDeep : C.blue }) + text(x + cw / 2, y + 64, sub, { size: 13, color: deep ? C.softOnDeep : C.muted }), start);
    rows.forEach((r, i) => {
      const ry = y + 84 + i * rowStep;
      s += reveal(box(x + pad, ry, cw - pad * 2, rowH, { fill: deep ? C.deep : C.paper, stroke: deep ? C.softOnDeep : C.line, rx: 10 }) + text(x + cw / 2, ry + rowH / 2 + 6, r, { size, color: deep ? C.onDeep : C.ink, weight: 600 }), start + 0.3 + i * 0.25);
    });
    return s;
  };
  const band = (x, y, bw, bh, size, delay) => reveal(`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="14" fill="${C.blue}" fill-opacity="0.2" stroke="${C.blue}"/><path d="M${x + 22} ${y + bh / 2} q5 -4 10 0 q5 4 10 0 M${x + bw - 42} ${y + bh / 2} q5 -4 10 0 q5 4 10 0" stroke="${C.blue}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` + text(x + bw / 2, y + bh / 2 + 6, 'Biscayne Bay: the same water', { size, weight: 700 }), delay);
  let b = '';
  if (mobile) {
    b += col(20, 16, 316, 330, 'Counted in court', 'what must be fixed, by when', fix, false, 0, 60, 48, 16);
    b += fade(`<path d="M178 352 V360 M178 372 V380" stroke="${C.muted}" stroke-width="2.5" stroke-linecap="round"/>` + text(196, 371, 'no shared page', { size: 13, color: C.muted, anchor: 'start' }), 1.6);
    b += col(20, 386, 316, 330, 'Counted in a study', 'what the bay supports in a year', bay, true, 1.0, 60, 48, 16);
    b += line('M338 180 H350 V740', { arrow: a, delay: 2.2, width: 2.2 });
    b += line('M178 718 V740', { arrow: a, delay: 2.2 });
    b += band(20, 746, 340, 48, 15, 2.5);
  } else {
    b += col(30, 24, 340, 364, 'Counted in court', 'what must be fixed, by when', fix, false, 0, 66, 52, 17);
    b += col(450, 24, 340, 364, 'Counted in a study', 'what the bay supports in a year', bay, true, 0.9, 66, 52, 17);
    b += fade(`<path d="M376 206 H394 M426 206 H444" stroke="${C.muted}" stroke-width="2.5" stroke-linecap="round"/>` + text(410, 236, ['no shared', 'page'], { size: 13, color: C.muted, gap: 1.25 }), 1.9);
    b += line('M200 390 V414', { arrow: a, delay: 2.2 }) + line('M620 390 V414', { arrow: a, delay: 2.2 });
    b += band(30, 420, 760, 50, 16, 2.5);
  }
  return svg({ id, width: w, height: h, title: 'They meet in the bay, not on paper', desc: 'Two columns with no shared page between them. Left, counted in court, what must be fixed and by when: consent decrees since 1994, 1.6 billion dollars for 82 projects, court-entered deadlines and public status reports. Right, counted in a study, what the bay supports in a year: Biscayne Bay-related activity of 64 billion dollars in output, 448,000 jobs, 4 billion dollars in tax revenue and 19 percent of the county economy in 2022. Both columns connect to the same water, Biscayne Bay.', body: b });
}

// Fig. 08: between nations, voluntary. Within a nation, law. The bill lands locally.
function mandate(mobile = false) {
  const w = mobile ? 380 : 820;
  const h = mobile ? 818 : 470;
  const id = `gv-mandate-${mobile ? 'm' : 'w'}`;
  const a = `${id}-arrow`;
  const global = [['G20 Water Reuse Initiative', '“voluntary, non-prescriptive”'], ['Kyoto Protocol, 1997', 'binding only for those who join'], ['Paris Agreement, 2015', 'each country sets its own target']];
  const card = (x, y, cw, ch, t, s, { dash = false, fill = C.paper, stroke = C.blue, ts = 15, ss = 13 } = {}) =>
    box(x, y, cw, ch, { dash, fill, stroke }) + text(x + cw / 2, y + (s ? ch / 2 - 3 : ch / 2 + 5), t, { size: ts, weight: 700, color: dash ? C.muted : C.ink }) + (s ? text(x + cw / 2, y + ch / 2 + 17, s, { size: ss, color: C.muted }) : '');
  const law = (x, y, t, mid, low) => box(x, y, 340, 92, { fill: C.tint, stroke: C.blue }) + text(x + 170, y + 28, t, { size: 16, weight: 700 }) + text(x + 170, y + 52, mid, { size: 14 }) + text(x + 170, y + 74, low, { size: 13, color: C.muted });
  let b = '';
  if (mobile) {
    b += fade(text(190, 36, 'Between nations', { size: 18, weight: 700, color: C.muted }) + text(190, 58, 'voluntary or optional', { size: 13, color: C.muted }), 0);
    global.forEach(([t, s], i) => { b += reveal(card(20, 74 + i * 68, 340, 58, t, s, { dash: true, stroke: C.line }), 0.2 + i * 0.3); });
    b += fade(`<path d="M190 278 V300" stroke="${C.muted}" stroke-width="2" stroke-dasharray="3 6" fill="none"/><path d="M178 306 h24" stroke="${C.muted}" stroke-width="2" stroke-linecap="round"/>` + text(190, 332, 'No utility deadline here', { size: 14, weight: 700, color: C.muted }), 1.2);
    b += fade(text(190, 382, 'Within the United States', { size: 18, weight: 700 }) + text(190, 404, 'binding, with dates', { size: 13, color: C.muted }), 1.4);
    b += fade(`<rect x="10" y="414" width="360" height="214" rx="20" fill="none" stroke="${C.blue}" stroke-opacity="0.55" stroke-width="1.5"/>`, 1.5);
    b += reveal(law(20, 424, 'Clean Water Act', 'Consent decree · $1.6 billion', 'EPA, DOJ and a federal court'), 1.6);
    b += reveal(law(20, 526, 'Florida law', 'Outfall program · $2 billion+', 'end normal outfall use, reuse 60%'), 1.9);
    b += line('M190 630 V646', { arrow: a, delay: 2.2 });
    b += reveal(card(40, 650, 300, 50, 'Miami-Dade Water and Sewer', '', { fill: C.tint }), 2.4);
    b += line('M190 702 V722', { arrow: a, delay: 2.6 });
    b += pulse(box(30, 728, 320, 74, { fill: C.deep, stroke: C.deep }) + text(190, 758, 'Ratepayers and crews', { size: 17, weight: 700, color: C.onDeep }) + text(190, 782, 'the deadline and the bill land here', { size: 13, color: C.softOnDeep }), 2.9);
  } else {
    b += fade(text(205, 44, 'Between nations', { size: 20, weight: 700, color: C.muted }) + text(205, 68, 'voluntary or optional', { size: 14, color: C.muted }), 0);
    global.forEach(([t, s], i) => { b += reveal(card(40, 88 + i * 76, 330, 62, t, s, { dash: true, stroke: C.line, ts: 16 }), 0.2 + i * 0.3); });
    b += fade(`<path d="M205 316 V352" stroke="${C.muted}" stroke-width="2" stroke-dasharray="3 6" fill="none"/><path d="M191 360 h28" stroke="${C.muted}" stroke-width="2" stroke-linecap="round"/>` + text(205, 392, 'No utility deadline here', { size: 16, weight: 700, color: C.muted }), 1.2);
    b += fade(text(615, 44, 'Within the United States', { size: 20, weight: 700 }) + text(615, 68, 'binding, with dates', { size: 14, color: C.muted }), 1.4);
    b += reveal(card(440, 88, 168, 62, 'Clean Water Act', 'EPA · DOJ · court', { ss: 12 }), 1.6);
    b += reveal(card(622, 88, 168, 62, 'Florida law', 'outfall and reuse', { ss: 12 }), 1.8);
    b += line('M524 152 V184', { arrow: a, delay: 2.0 }) + line('M706 152 V184', { arrow: a, delay: 2.0 });
    b += reveal(card(440, 190, 168, 62, 'Consent decree', '$1.6B · 82 projects', { fill: C.tint, ss: 12 }), 2.2);
    b += reveal(card(622, 190, 168, 62, 'Outfall program', '$2B+ · 24 projects', { fill: C.tint, ss: 12 }), 2.3);
    b += line('M524 254 C524 274 556 280 572 290', { arrow: a, delay: 2.5 }) + line('M706 254 C706 274 674 280 658 290', { arrow: a, delay: 2.5 });
    b += reveal(card(480, 296, 270, 54, 'Miami-Dade Water and Sewer', '', { fill: C.tint }), 2.7);
    b += line('M615 352 V376', { arrow: a, delay: 2.8 });
    b += pulse(box(465, 382, 300, 72, { fill: C.deep, stroke: C.deep }) + text(615, 412, 'Ratepayers and crews', { size: 18, weight: 700, color: C.onDeep }) + text(615, 436, 'the deadline and the bill land here', { size: 13, color: C.softOnDeep }), 3.0);
  }
  return svg({ id, width: w, height: h, title: 'Between nations, mostly voluntary. Within a nation, law.', desc: 'Left, between nations: the G20 Water Reuse Initiative calls itself voluntary and non-prescriptive; the Kyoto Protocol of 1997 bound only the countries that joined; under the Paris Agreement of 2015 each country sets its own target. None of them sets a deadline for a utility. Right, within the United States: the Clean Water Act, through the EPA, the Justice Department and a federal court, produced the 1.6 billion dollar consent decree; Florida law produced the ocean outfall program of more than 2 billion dollars, which ends normal outfall use and requires 60 percent reuse. Both land on Miami-Dade Water and Sewer, and the deadline and the bill land on ratepayers and crews.', body: b });
}

// Fig. 10: read the verb, then build the scoreboard. A staircase, one step at a time.
function scoreboard(mobile = false) {
  const w = mobile ? 380 : 820;
  const h = mobile ? 530 : 540;
  const id = `gv-score-${mobile ? 'm' : 'w'}`;
  const a = `${id}-arrow`;
  const steps = [['1. Read the verb', 'shall, or only encourage?'], ['2. Pick the metric', 'reuse, overflows, cost'], ['3. Set the baseline', 'where you are today'], ['4. Owner and money', 'who answers, who pays'], ['5. Report on a date', 'in public, on schedule']];
  const result = (x, y, bw, bh) => pulse(box(x, y, bw, bh, { fill: C.deep, stroke: C.deep }) + text(x + bw / 2, y + 36, 'Your scoreboard', { size: 20, serif: true, color: C.onDeep }) + text(x + bw / 2, y + 62, ['your evidence when you', 'ask for funding'], { size: 13, color: C.softOnDeep, gap: 1.35 }), 2.4);
  let b = '';
  if (mobile) {
    steps.forEach(([t, s], i) => {
      const y = 20 + i * 76;
      b += reveal(box(40, y, 300, 56, { fill: i === 0 ? C.tint : C.paper, stroke: C.blue }) + text(190, y + 24, t, { size: 15, weight: 700 }) + text(190, y + 44, s, { size: 13, color: C.muted }), i * 0.35);
      b += line(`M190 ${y + 58} V${y + 72}`, { arrow: a, delay: 0.2 + i * 0.35 });
    });
    b += result(40, 402, 300, 104);
  } else {
    steps.forEach(([t, s], i) => {
      const x = 30 + i * 118;
      const y = 460 - i * 80;
      b += reveal(box(x, y, 210, 60, { fill: i === 0 ? C.tint : C.paper, stroke: C.blue }) + text(x + 105, y + 26, t, { size: 16, weight: 700 }) + text(x + 105, y + 47, s, { size: 13, color: C.muted }), i * 0.35);
      if (i < steps.length - 1) b += line(`M${x + 165} ${y - 1} V${y - 17}`, { arrow: a, delay: 0.2 + i * 0.35 });
    });
    b += line('M640 138 V120', { arrow: a, delay: 1.9 });
    b += result(540, 14, 250, 104);
  }
  return svg({ id, width: w, height: h, title: 'Read the verb, then build the scoreboard', desc: 'A five-step staircase. One: read the verb, shall or only encourage. Two: pick the metric, such as reuse, overflows or cost. Three: set the baseline, where you are today. Four: name the owner and the money. Five: report on a date, in public, on schedule. At the top is your scoreboard, your evidence when you ask for funding.', body: b });
}

// Fig. 07: since Kyoto. Yearly mean CO2 at Mauna Loa, NOAA Global Monitoring Laboratory (co2_annmean_mlo.txt).
const CO2 = [[1997, 363.88], [1998, 366.84], [1999, 368.54], [2000, 369.71], [2001, 371.32], [2002, 373.45], [2003, 375.98], [2004, 377.70], [2005, 379.98], [2006, 382.09], [2007, 384.02], [2008, 385.83], [2009, 387.64], [2010, 390.10], [2011, 391.85], [2012, 394.06], [2013, 396.74], [2014, 398.81], [2015, 401.01], [2016, 404.41], [2017, 406.76], [2018, 408.72], [2019, 411.65], [2020, 414.21], [2021, 416.41], [2022, 418.53], [2023, 421.08], [2024, 424.61], [2025, 427.35]];
function sinceKyoto(mobile = false) {
  const w = mobile ? 380 : 820;
  const h = mobile ? 366 : 400;
  const id = `gv-kyoto-${mobile ? 'm' : 'w'}`;
  const g = mobile ? { x0: 48, x1: 360, y0: 320, y1: 70 } : { x0: 80, x1: 760, y0: 330, y1: 60 };
  const X = year => +(g.x0 + ((year - 1997) / 28) * (g.x1 - g.x0)).toFixed(1);
  const Y = ppm => +(g.y0 - ((ppm - 350) / 90) * (g.y0 - g.y1)).toFixed(1);
  const tick = mobile ? 13 : 12;
  let b = '';
  let grid = '';
  for (const v of [350, 375, 400, 425]) grid += `<path d="M${g.x0} ${Y(v)} H${g.x1}" stroke="${C.line}" stroke-width="${v === 350 ? 1.4 : 1}"${v === 350 ? '' : ' stroke-dasharray="3 5"'} fill="none"/>` + text(g.x0 - 8, Y(v) + 4, String(v), { size: tick, color: C.muted, anchor: 'end' });
  const years = mobile ? [[1997, 'start'], [2015, 'middle'], [2025, 'end']] : [[1997, 'middle'], [2005, 'middle'], [2015, 'middle'], [2025, 'middle']];
  for (const [year, anchor] of years) grid += text(X(year), g.y0 + (mobile ? 24 : 22), String(year), { size: tick, color: C.muted, anchor });
  b += fade(grid + text(g.x0, mobile ? 24 : 32, mobile ? 'CO2 in the air (ppm)' : 'Carbon dioxide in the air (ppm)', { size: 13, color: C.muted, anchor: 'start', weight: 700 }), 0);
  b += line(CO2.map(([year, v], i) => `${i ? 'L' : 'M'}${X(year)} ${Y(v)}`).join(' '), { delay: 0.3, width: 2.4 });
  const dot = (year, v) => `<circle cx="${X(year)}" cy="${Y(v)}" r="5.5" fill="${C.blue}" stroke="${C.paper}" stroke-width="2"/>`;
  const leader = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${C.muted}" stroke-width="1.2" fill="none"/>`;
  const label = (x, y, bw, rows) => box(x, y, bw, 52, { stroke: C.blue, rx: 10 }) + text(x + bw / 2, y + 22, rows[0], { size: 14, weight: 700 }) + text(x + bw / 2, y + 41, rows[1], { size: 13, color: C.muted });
  if (mobile) {
    b += fade(leader(150, 286, X(1997) + 6, Y(363.88)), 1.0) + reveal(label(150, 262, 186, ['1997 · Kyoto adopted', '364 ppm']), 1.0) + pulse(dot(1997, 363.88), 0.9);
    b += fade(leader(222, 144, X(2015) - 3, Y(401.01) - 6), 1.8) + reveal(label(64, 92, 176, ['2015 · Paris', '401 ppm']), 1.8) + pulse(dot(2015, 401.01), 1.7);
    b += fade(leader(340, 68, X(2025) - 2, Y(427.35) - 6), 2.6) + reveal(label(212, 16, 140, ['2025', '427 ppm']), 2.6) + pulse(dot(2025, 427.35), 2.5);
  } else {
    b += fade(leader(112, 222, X(1997) + 2, Y(363.88) - 6), 1.0) + reveal(label(90, 170, 190, ['1997 · Kyoto adopted', '364 ppm']), 1.0) + pulse(dot(1997, 363.88), 0.9);
    b += fade(leader(500, 148, X(2015) - 2, Y(401.01) - 6), 1.8) + reveal(label(326, 96, 214, ['2015 · Paris Agreement', '401 ppm']), 1.8) + pulse(dot(2015, 401.01), 1.7);
    b += fade(leader(736, 72, X(2025) - 2, Y(427.35) - 6), 2.6) + reveal(label(600, 20, 150, ['2025', '427 ppm']), 2.6) + pulse(dot(2025, 427.35), 2.5);
  }
  // Hover layer: every yearly value is readable on hover, without scripts.
  b += CO2.map(([year, v]) => `<circle cx="${X(year)}" cy="${Y(v)}" r="9" fill="transparent"><title>${year}: ${v.toFixed(2)} ppm</title></circle>`).join('');
  return svg({ id, width: w, height: h, title: 'Since Kyoto, carbon dioxide in the air kept rising', desc: 'Line chart of yearly average carbon dioxide at Mauna Loa Observatory, from NOAA. It rises every year from about 364 parts per million in 1997, when the Kyoto Protocol was adopted, to about 401 in 2015, the year of the Paris Agreement, and about 427 in 2025. The vertical axis runs from 350 to 440 parts per million.', body: b });
}

// Fig. 09: the human race in the middle of its natural assets.
function nexus(mobile = false) {
  const w = mobile ? 380 : 820;
  const h = mobile ? 668 : 460;
  const id = `gv-nexus-${mobile ? 'm' : 'w'}`;
  const a = `${id}-arrow`;
  const c = mobile ? { x: 190, y: 190, R: 128, r: 52, bw: 104, bh: 40, size: 14 } : { x: 270, y: 232, R: 150, r: 60, bw: 124, bh: 44, size: 16 };
  const names = ['Water', 'Climate', 'Food', 'Air'];
  const pts = names.map((_, i) => { const t = ((-90 + i * 90) * Math.PI) / 180; return [+(c.x + c.R * Math.cos(t)).toFixed(1), +(c.y + c.R * Math.sin(t)).toFixed(1)]; });
  let b = '';
  b += fade(`<circle cx="${c.x}" cy="${c.y}" r="${c.R}" fill="none" stroke="${C.muted}" stroke-width="1.6" stroke-dasharray="5 7"/>`, 0.2);
  pts.forEach(([x, y], i) => { b += line(`M${c.x} ${c.y} L${x} ${y}`, { delay: 0.3 + i * 0.2, width: 2 }); });
  b += pulse(`<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="${C.deep}" stroke="${C.deep}"/>` + text(c.x, c.y - 2, ['The human', 'race'], { size: mobile ? 15 : 17, weight: 700, color: C.onDeep, gap: 1.25 }), 0);
  pts.forEach(([x, y], i) => { b += reveal(box(+(x - c.bw / 2).toFixed(1), +(y - c.bh / 2).toFixed(1), c.bw, c.bh, { fill: C.tint, stroke: C.blue, rx: 12 }) + text(x, y + 5, names[i], { size: c.size, weight: 700 }), 0.5 + i * 0.25); });
  if (mobile) {
    b += fade(text(190, 368, 'between nations: mostly voluntary', { size: 14, serif: true, italic: true, color: C.muted }), 1.8);
    b += reveal(box(20, 388, 340, 104) + text(190, 414, 'On one hand', { size: 13, color: C.muted }) + text(190, 444, ['We debate whether AI', 'could end the human race'], { size: 17, serif: true, gap: 1.35 }), 2.2);
    b += reveal(box(20, 508, 340, 146, { fill: C.deep, stroke: C.deep }) + text(190, 534, 'On the other', { size: 13, color: C.softOnDeep }) + text(190, 564, ['Air, water, food and climate', 'run mostly on voluntary', 'pledges between nations'], { size: 16, weight: 700, color: C.onDeep, gap: 1.35 }) + text(190, 636, 'few mandates · rarely a court', { size: 13, color: C.softOnDeep }), 2.8);
  } else {
    b += fade(text(270, 440, 'between nations: mostly voluntary', { size: 15, serif: true, italic: true, color: C.muted }), 1.8);
    b += reveal(box(530, 62, 260, 124) + text(660, 92, 'On one hand', { size: 13, color: C.muted }) + text(660, 126, ['We debate whether AI', 'could end the human race'], { size: 17, serif: true, gap: 1.35 }), 2.2);
    b += reveal(box(530, 226, 260, 172, { fill: C.deep, stroke: C.deep }) + text(660, 256, 'On the other', { size: 13, color: C.softOnDeep }) + text(660, 290, ['Air, water, food and climate', 'run mostly on voluntary', 'pledges between nations'], { size: 15, weight: 700, color: C.onDeep, gap: 1.4 }) + text(660, 374, 'few mandates · rarely a court', { size: 13, color: C.softOnDeep }), 2.8);
    b += line('M528 318 C506 318 484 312 466 300', { arrow: a, delay: 2.7 });
  }
  return svg({ id, width: w, height: h, title: 'The human race sits in the middle of its natural assets', desc: 'Conceptual diagram. The human race is at the center, connected to four natural assets: water, climate, food and air. A dashed ring around them is labeled between nations, mostly voluntary. Beside it, two cards. On one hand, we debate whether artificial intelligence could end the human race. On the other, air, water, food and climate run mostly on voluntary pledges between nations, with few mandates and rarely a court.', body: b });
}

const figures = [
  ['two-notices', twoNotices],
  ['ground-zero', ground],
  ['fish-kill', fishKill],
  ['g20-words', wordLedger],
  ['two-timelines', timeline],
  ['two-ledgers', twoLedgers],
  ['since-kyoto', sinceKyoto],
  ['mandate', mandate],
  ['nexus', nexus],
  ['scoreboard', scoreboard],
];

// Static fallback for print and email: resolve theme variables, drop motion.
const raster = source => {
  let s = source.replace(/<style>[\s\S]*?<\/style>/, '');
  while (/var\(--[^,()]+,\s*([^()]*?)\)/.test(s)) s = s.replace(/var\(--[^,()]+,\s*([^()]*?)\)/g, '$1');
  // Photos are linked by site path in the page; the static export needs them embedded.
  s = s.replace(/href="\/images\/articles\/whats-voluntary-is-voluntary\/([^"]+\.jpg)"/g, (_, file) => `href="data:image/jpeg;base64,${fs.readFileSync(`${out}/${file}`).toString('base64')}"`);
  return s.replace(/pathLength="1"/g, '');
};

for (const [name, fn] of figures) {
  for (const mobile of [false, true]) {
    const file = `${name}${mobile ? '-mobile' : ''}`;
    const source = `${fn(mobile)}\n`;
    fs.writeFileSync(`${out}/${file}.svg`, source);
    await sharp(Buffer.from(raster(source)), { density: 192 }).flatten({ background: '#f5f3ed' }).png().toFile(`${out}/${file}.png`);
  }
}

console.log(`Built ${figures.length} figure families, ${figures.length * 2} SVGs and ${figures.length * 2} PNG exports in ${out}.`);
