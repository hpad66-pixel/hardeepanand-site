// One small opening drawing per published article, in the same hand-drawn style as the
// home page. Each is a picture of the article's own point, not a chart: no figures here.
// Canvas is 600 x 300. Colours and movements come from src/styles/waterworks.css.
const INK = 'var(--wl-ink)';
const pipe = (d, { empty = false, w = 22 } = {}) =>
  `<path d="${d}" stroke="${INK}" stroke-width="${w}" stroke-linecap="butt"/>` +
  `<path d="${d}" stroke="var(${empty ? '--wl-pipe-empty' : '--wl-water'})" stroke-width="${w - 9}" stroke-linecap="butt"/>` +
  (empty ? '' : `<path class="wl-rundash" d="${d}" stroke="var(--wl-water-light)" stroke-width="3"/>`);
const drop = (x, y, { s = 1, mouth = 'smile', late = false } = {}) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="wl-bob${late ? ' wl-late' : ''}">` +
  `<path d="M0 -22 C-9 -8 -14 0 -14 8 a14 14 0 0 0 28 0 C14 0 9 -8 0 -22 Z" fill="var(--wl-aquifer)" stroke="${INK}" stroke-width="3"/>` +
  `<circle cx="-5" cy="6" r="1.9" fill="${INK}" stroke="none"/><circle cx="5" cy="6" r="1.9" fill="${INK}" stroke="none"/>` +
  `<path d="${mouth === 'flat' ? 'M-5 14 h10' : 'M-5 12 q5 5 10 0'}" stroke="${INK}" stroke-width="2.2"/></g></g>`;
// --hs repeats the size for the stylesheet, which draws the smaller labels larger on phones (article-opener.css).
const hand = (x, y, text, { size = 30, anchor = 'start', rotate = 0, ink = false } = {}) =>
  `<text class="wl-hand${ink ? ' wl-ink-text' : ''}" x="${x}" y="${y}" font-size="${size}" style="--hs:${size}" text-anchor="${anchor}"${rotate ? ` transform="rotate(${rotate} ${x} ${y})"` : ''}>${text}</text>`;
const person = (x, ground, { ghost = false } = {}) =>
  `<g stroke="${INK}" stroke-width="3.5"${ghost ? ' stroke-dasharray="5 6" opacity=".55"' : ''}>` +
  `<path d="M${x} ${ground - 60} V${ground - 28} M${x} ${ground - 28} l-10 28 M${x} ${ground - 28} l10 28 M${x} ${ground - 52} l-14 20 M${x} ${ground - 52} l14 20"/>` +
  `<circle cx="${x}" cy="${ground - 72}" r="11" fill="var(--wl-white)"/>` +
  (ghost ? '' : `<path d="M${x - 13} ${ground - 75} a13 13 0 0 1 26 0 z" fill="var(--wl-gold)"/><path d="M${x - 16} ${ground - 75} h32"/>`) +
  `</g>`;
const arrow = (d, tip, angle) =>
  `<path d="${d}" stroke="var(--wl-note)" stroke-width="2.6"/><path d="M-9 -6 L0 0 L-9 6" transform="translate(${tip}) rotate(${angle})" stroke="var(--wl-note)" stroke-width="2.6"/>`;
const spiral = (cx, cy, turns, maxR) => {
  let d = '';
  const n = turns * 28;
  for (let i = 0; i <= n; i += 1) {
    const t = i / n, a = t * turns * 2 * Math.PI, r = 3 + t * (maxR - 3);
    d += `${i ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }
  return d;
};

// The same pieces draw the playful pictures inside articles (src/data/article-sketches.js).
export const kit = { INK, pipe, drop, hand, person, arrow, spiral };

export const openers = {
  'g20-water-reuse-voluntary-miami-dade-law': {
    line: 'Same water. Two very different words.',
    label: 'Two pipes. The top one is marked voluntary: it is empty, with a valve nobody has to turn and a water drop waiting beside it. The bottom one is marked the law: water runs through it past a meter and a calendar, with a smiling drop on top.',
    svg:
      pipe('M20 92 H580', { empty: true }) +
      `<path d="M330 81 V60" stroke="${INK}" stroke-width="8"/><circle cx="330" cy="40" r="20" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M330 24 V56 M314 40 H346 M319 29 L341 51 M341 29 L319 51" stroke="${INK}" stroke-width="2.6"/><circle cx="330" cy="40" r="4.5" fill="var(--wl-gold)" stroke="${INK}" stroke-width="2.2"/>` +
      drop(214, 59, { mouth: 'flat' }) +
      hand(24, 60, 'voluntary', { size: 38 }) + hand(364, 52, 'if you feel like it', { size: 26 }) +
      pipe('M20 212 H580') +
      `<circle cx="330" cy="212" r="27" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><circle cx="330" cy="212" r="19" fill="none" stroke="var(--wl-gold)" stroke-width="4"/><path d="M330 212 L342 199" stroke="${INK}" stroke-width="3"/><circle cx="330" cy="212" r="3" fill="${INK}" stroke="none"/>` +
      `<path d="M474 201 V190" stroke="${INK}" stroke-width="3.5"/><rect x="452" y="146" width="44" height="44" rx="6" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M452 160 H496" stroke="${INK}" stroke-width="3"/><path d="M463 140 V152 M485 140 V152" stroke="${INK}" stroke-width="3.5"/><path d="M463 174 l8 8 l14 -15" stroke="var(--wl-water)" stroke-width="4"/>` +
      drop(214, 179, { late: true }) +
      hand(24, 180, 'the law', { size: 38 }) + hand(364, 272, 'someone, by a date', { size: 26 }),
  },
  'head-in-the-clouds-is-not-an-insult': {
    line: 'Head up there. Feet down here. Then make it rain.',
    label: 'A person stands with their feet on the ground and their head inside a cloud. Rain falls from the cloud beside them onto a small plant growing from the ground.',
    svg:
      `<path d="M20 268 H580" stroke="${INK}" stroke-width="3.5"/>` +
      `<g stroke="${INK}" stroke-width="3.5"><path d="M226 86 V186 M226 186 l-18 82 M226 186 l18 82 M226 116 l-30 44 M226 116 l30 40"/></g>` +
      `<path class="wl-bob" d="M140 92 a28 28 0 0 1 8 -54 a44 44 0 0 1 84 -14 a36 36 0 0 1 66 16 a27 27 0 0 1 14 52 z" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/>` +
      `<g class="wl-rain" stroke="var(--wl-water)" stroke-width="4"><path d="M286 112 l-4 14"/><path d="M308 140 l-4 14"/><path d="M290 170 l-4 14"/><path d="M312 196 l-4 14"/><path d="M294 222 l-4 14"/></g>` +
      `<g stroke="${INK}" stroke-width="3.5"><path d="M330 268 V236"/><path d="M330 250 q-22 -4 -22 -22 q22 0 22 22 z" fill="var(--wl-leaf)"/><path d="M330 240 q22 -6 20 -26 q-22 2 -20 26 z" fill="var(--wl-leaf)"/></g>` +
      hand(372, 62, 'head up here', { size: 32 }) + arrow('M366 54 q-18 -8 -36 2', '330 56', 172) +
      hand(26, 236, 'feet down here', { size: 32 }) + arrow('M150 246 q22 12 46 12', '198 258', 0) +
      hand(372, 232, 'useful work', { size: 32 }) + arrow('M368 240 q-10 12 -22 12', '346 252', 180),
  },
  'nature-already-has-the-math': {
    line: 'Nature has been balancing this account all along.',
    label: 'The water cycle drawn as one loop: rain falls from a cloud onto a mountain, rivers run to the sea, the sun lifts the water, and clouds carry it back. A smiling drop in the middle says it all adds up.',
    svg:
      `<path d="M300 50 A200 100 0 1 0 300 250 A200 100 0 1 0 300 50" stroke="${INK}" stroke-width="20"/><path d="M300 50 A200 100 0 1 0 300 250 A200 100 0 1 0 300 50" stroke="var(--wl-water)" stroke-width="12"/><path class="wl-rundash" d="M300 50 A200 100 0 1 0 300 250 A200 100 0 1 0 300 50" stroke="var(--wl-water-light)" stroke-width="3"/>` +
      `<path d="M248 62 a17 17 0 0 1 6 -33 a27 27 0 0 1 50 -8 a22 22 0 0 1 40 10 a16 16 0 0 1 6 31 z" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/>` +
      `<path d="M56 192 L100 104 L144 192 Z" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M86 132 l8 8 l6 -7 l6 7 l8 -8" stroke="${INK}" stroke-width="3"/>` +
      `<path d="M236 232 q16 -12 32 0 t32 0 t32 0 t32 0 V270 H236 Z" fill="var(--wl-aquifer)" stroke="${INK}" stroke-width="3.5"/>` +
      `<g class="wl-spin" stroke="${INK}" stroke-width="3.5"><path d="M500 114 V186 M464 150 H536 M474.5 124.5 L525.5 175.5 M525.5 124.5 L474.5 175.5"/></g><circle cx="500" cy="150" r="21" fill="var(--wl-gold)" stroke="${INK}" stroke-width="3.5"/>` +
      drop(240, 150, { s: 1.15 }) + hand(270, 146, 'it all', { size: 34, ink: true }) + hand(270, 180, 'adds up', { size: 34, ink: true }) +
      hand(28, 62, 'rain falls', { size: 28 }) + hand(22, 268, 'rivers run', { size: 28 }) + hand(424, 272, 'the sun lifts it', { size: 28 }) + hand(408, 52, 'clouds carry it', { size: 28 }),
  },
  'adapt-dont-pivot': {
    line: 'Don’t dig up the pipe. Add to it.',
    label: 'One pipe with water running through it. The left half is old and patched, marked what you already know. A gold coupling joins it to a new section with a sensor on it, marked the new tools.',
    svg:
      pipe('M20 180 H580') +
      `<g stroke="${INK}" stroke-width="3"><rect x="126" y="164" width="44" height="32" rx="4" fill="var(--wl-pipe-empty)"/><path d="M134 172 h.1 M162 172 h.1 M134 188 h.1 M162 188 h.1" stroke-width="5" stroke-linecap="round"/><path d="M60 167 V193 M230 167 V193" stroke-width="4"/></g>` +
      `<rect x="282" y="156" width="40" height="48" rx="7" fill="var(--wl-gold)" stroke="${INK}" stroke-width="3.5"/><path d="M294 156 V204 M310 156 V204" stroke="${INK}" stroke-width="2.5"/>` +
      `<rect x="446" y="140" width="34" height="28" rx="5" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M463 140 V124" stroke="${INK}" stroke-width="3.5"/><g class="wl-signal" stroke="var(--wl-water)" stroke-width="3.5"><path d="M474 116 a13 13 0 0 0 -22 0"/><path d="M483 107 a25 25 0 0 0 -40 0"/></g><circle class="wl-pulse" cx="463" cy="154" r="4.5" fill="var(--wl-water)" stroke="none"/>` +
      drop(92, 147) +
      hand(22, 92, 'what you already know', { size: 32 }) + hand(392, 72, 'the new tools', { size: 32 }) +
      hand(228, 264, 'join them here', { size: 32 }) + arrow('M300 240 V216', '300 212', -90),
  },
  'in-your-head': {
    line: 'Stop circling. Take one step.',
    label: 'A head with a thought spinning round and round inside it. A pipe leads out of the head and drips onto the first of three steps, where a smiling drop stands.',
    svg:
      `<path d="M52 270 q8 -46 68 -56 q60 10 68 56" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><circle cx="120" cy="138" r="78" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/>` +
      `<path class="wl-spin wl-fast" d="${spiral(120, 138, 4, 58)}" stroke="var(--wl-water)" stroke-width="4"/>` +
      pipe('M196 138 H348 q14 0 14 14 V196') +
      `<path d="M348 196 H376" stroke="${INK}" stroke-width="5"/><path class="wl-drip" d="M362 204 v8" stroke="var(--wl-water)" stroke-width="5"/>` +
      `<path d="M330 270 V240 H420 V206 H500 V172 H580 V270 Z" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/>` +
      drop(394, 218) +
      hand(40, 40, 'round and round', { size: 32 }) + hand(398, 112, 'one next step', { size: 32 }) + arrow('M430 124 q-4 34 -22 62', '406 190', 118),
  },
  'fifty-steps-back': {
    line: 'Step back until you can see what it stands on.',
    label: 'A building drawn with its foundations showing under the ground. A faint figure stands right against the wall, too close to see it. A second figure has walked back and can now see the whole building and what it stands on.',
    svg:
      `<rect x="20" y="200" width="560" height="74" fill="var(--wl-ground)" stroke="none"/><path d="M20 200 H580" stroke="${INK}" stroke-width="3.5"/>` +
      `<rect x="46" y="56" width="124" height="144" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M66 84 h22 M97 84 h22 M128 84 h22 M66 114 h22 M97 114 h22 M128 114 h22 M66 144 h22 M97 144 h22 M128 144 h22" stroke="${INK}" stroke-width="3.5"/><rect x="96" y="166" width="24" height="34" fill="${INK}" stroke="none"/>` +
      `<rect x="34" y="200" width="148" height="24" fill="var(--wl-gold)" stroke="${INK}" stroke-width="3.5"/><rect x="56" y="224" width="18" height="40" fill="var(--wl-white)" stroke="${INK}" stroke-width="3"/><rect x="142" y="224" width="18" height="40" fill="var(--wl-white)" stroke="${INK}" stroke-width="3"/><rect x="99" y="224" width="18" height="40" fill="var(--wl-white)" stroke="${INK}" stroke-width="3"/>` +
      person(194, 200, { ghost: true }) + person(506, 200) +
      `<path d="M494 132 L172 60 M494 132 L186 250" stroke="var(--wl-gold)" stroke-width="3" stroke-dasharray="3 10"/>` +
      `<path d="M226 190 h.1 M258 186 h.1 M290 190 h.1 M322 186 h.1 M354 190 h.1 M386 186 h.1 M418 190 h.1 M450 186 h.1" stroke="${INK}" stroke-width="7" stroke-linecap="round" opacity=".5"/>` +
      hand(190, 104, 'too close', { size: 28 }) + hand(414, 100, 'ah, there it is', { size: 30 }) +
      hand(318, 252, 'fifty steps back', { size: 32 }) + arrow('M500 242 H526', '530 242', 0),
  },
  'data-governance': {
    line: 'Every record should carry its papers.',
    label: 'Three water drops ride along a pipe. Each one has a tag tied to it: my name, my owner, my history.',
    svg:
      pipe('M20 244 H580') +
      [[110, 'my name', -4, false], [300, 'my owner', 3, true], [490, 'my history', -2, false]].map(([x, t, r, late]) =>
        `<path d="M${x} 189 q${r * 3} -36 0 -72" stroke="${INK}" stroke-width="2.5"/>` +
        `<g transform="rotate(${r} ${x} 88)"><rect x="${x - 78}" y="58" width="156" height="58" rx="10" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><circle cx="${x}" cy="107" r="4" fill="var(--wl-gold)" stroke="${INK}" stroke-width="2"/>` +
        hand(x, 96, t, { size: 32, anchor: 'middle', ink: true }) + `</g>` + drop(x, 211, { late })).join(''),
  },
  'vital-signs': {
    line: 'Keep watching after the money is spent.',
    label: 'A small sensor stuck on a pipe sends a signal to a screen. The line on the screen sags before a marker labelled you invest here, and climbs after it. A smiling drop sits on the pipe.',
    svg:
      pipe('M20 256 H580') +
      `<path d="M104 245 a18 18 0 0 1 36 0 z" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><circle class="wl-pulse" cx="122" cy="238" r="4" fill="var(--wl-water)" stroke="none"/>` +
      `<path d="M122 227 C122 150 150 116 214 116" stroke="${INK}" stroke-width="3" stroke-dasharray="2 8"/>` +
      `<rect x="214" y="52" width="360" height="150" rx="14" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/>` +
      `<path d="M384 64 V190" stroke="var(--wl-gold)" stroke-width="3.5" stroke-dasharray="6 7"/>` +
      `<path d="M234 104 q18 -14 36 0 t36 8 t36 10 t42 12 q22 -4 34 -28 t38 -22 t38 -8 t34 -4" stroke="var(--wl-water)" stroke-width="4.5"/>` +
      hand(250, 184, 'before', { size: 30, ink: true }) + hand(430, 184, 'after', { size: 30, ink: true }) +
      hand(384, 36, 'you invest here', { size: 30, anchor: 'middle' }) +
      drop(60, 223),
  },
  'civic-curriculum': {
    line: 'Start at the tap. Follow it all the way back.',
    label: 'A pipe runs from a pond marked the actual source, past a small treatment works with a worker in a hard hat marked the people who treat it, to a kitchen tap filling a glass marked your kitchen. A smiling water drop in a graduation cap rides on the pipe.',
    svg:
      `<path d="M16 250 q2 -34 48 -34 q46 0 48 34 z" fill="var(--wl-aquifer)" stroke="${INK}" stroke-width="3.5"/><path d="M36 236 q8 -6 16 0 t16 0 t16 0" stroke="var(--wl-water)" stroke-width="3"/>` +
      pipe('M106 238 H470 q14 0 14 -14 V150 q0 -14 14 -14 H520 q14 0 14 14 V166') +
      `<rect x="212" y="196" width="74" height="66" rx="6" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M204 198 L249 170 L294 198" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><circle cx="249" cy="226" r="13" fill="var(--wl-white)" stroke="${INK}" stroke-width="3"/><path d="M249 226 l7 -8" stroke="var(--wl-water)" stroke-width="3"/>` +
      person(318, 262) +
      `<path class="wl-rundash" d="M534 172 V228" stroke="var(--wl-water)" stroke-width="6"/>` +
      `<path d="M512 204 L518 262 H550 L556 204" fill="var(--wl-glass)" stroke="${INK}" stroke-width="3.5"/><path d="M515 232 L518 260 H550 L553 232 Z" fill="var(--wl-aquifer)" stroke="none"/>` +
      drop(400, 205) +
      `<g transform="translate(400 181)"><path d="M-20 -6 L0 -15 L20 -6 L0 3 Z" fill="${INK}" stroke="${INK}" stroke-width="2.5"/><path d="M20 -6 V8" stroke="var(--wl-gold)" stroke-width="3"/><circle cx="20" cy="10" r="3" fill="var(--wl-gold)" stroke="none"/></g>` +
      hand(8, 184, 'the actual source', { size: 28 }) +
      hand(176, 132, 'the people who treat it', { size: 28 }) + arrow('M300 142 q14 10 16 30', '316 174', 84) +
      hand(590, 96, 'your kitchen', { size: 28, anchor: 'end' }) + arrow('M546 104 q-6 12 -16 20', '528 126', 140),
  },
  'there-is-no-away': {
    line: 'There is no away. It only gets another address.',
    label: 'A house with a bin at the curb. A dotted arrow marked away, with a question mark, arcs up from the bin and comes down on a heap further along the street, next to a letter box. A handwritten note calls the heap another address. A water drop looks at it, unimpressed.',
    svg:
      `<path d="M10 263 H590" stroke="${INK}" stroke-width="3"/>` +
      `<rect x="40" y="200" width="70" height="62" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M30 202 L75 166 L120 202 Z" fill="var(--wl-gold)" stroke="${INK}" stroke-width="3.5"/><rect x="66" y="228" width="18" height="34" fill="var(--wl-aquifer)" stroke="${INK}" stroke-width="3"/>` +
      `<path d="M138 226 h32 l-5 36 h-22 z" fill="var(--wl-white)" stroke="${INK}" stroke-width="3.5"/><path d="M133 224 h42" stroke="${INK}" stroke-width="5"/>` +
      `<path d="M154 212 C190 34 384 30 412 200" stroke="var(--wl-note)" stroke-width="3.2" stroke-dasharray="3 10"/><path d="M-10 -7 L0 0 L-10 7" transform="translate(413 204) rotate(82)" stroke="var(--wl-note)" stroke-width="3.2"/>` +
      `<path d="M388 262 q24 -58 92 -56 q74 2 104 56 z" fill="var(--wl-soil-1)" stroke="${INK}" stroke-width="3.5"/>` +
      `<rect x="452" y="222" width="20" height="14" rx="2" fill="var(--wl-white)" stroke="${INK}" stroke-width="2.6" transform="rotate(-14 462 229)"/><circle cx="512" cy="236" r="8" fill="var(--wl-blush)" stroke="${INK}" stroke-width="2.6"/><path d="M536 250 l16 -12 l8 14 z" fill="var(--wl-leaf)" stroke="${INK}" stroke-width="2.6"/><path d="M484 250 h22" stroke="${INK}" stroke-width="2.6"/>` +
      `<path d="M366 262 V232" stroke="${INK}" stroke-width="4"/><rect x="352" y="216" width="28" height="17" rx="4" fill="var(--wl-white)" stroke="${INK}" stroke-width="3"/><path d="M380 220 h8 v-8" stroke="var(--wl-gold)" stroke-width="3"/>` +
      drop(262, 240, { mouth: 'flat' }) +
      hand(284, 60, 'away?', { size: 46, anchor: 'middle' }) +
      hand(592, 176, 'another address', { size: 30, anchor: 'end' }),
  },
};
