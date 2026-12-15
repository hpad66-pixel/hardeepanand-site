import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const base = 'public/images/articles/whats-voluntary-is-voluntary';

export const voluntaryFigures = {
  'voluntary-two-notices': {
    file: 'two-notices',
    eyebrow: 'Fig. 01 / Two notices',
    title: 'Two notices: one from the weather, one from the G20',
    caption: 'The alert on my phone at 1:13 AM on December 15, and under it the two notices side by side: one says take shelter now, the other calls itself voluntary, non-prescriptive and non-normative.',
    note: 'Top: the author’s own screenshot, cropped to the alert. The warning was issued by the National Weather Service in Miami on December 15, 2026, at 1:13 AM EST for southern Broward County. G20 wording from the Water Reuse Initiative text.',
    replay: 'Replay the two notices',
  },
  'voluntary-ground-zero': {
    file: 'ground-zero',
    eyebrow: 'Fig. 02 / Ground zero',
    title: 'One county, one water, one connected system',
    caption: 'Miami-Dade has 34 municipalities and unincorporated areas, each with its own lines on the map. The water doesn’t see those lines. The canals cross them, and the groundwater moves slowly east under all of them, toward the coast and the bay.',
    note: 'Schematic, not a map or to scale. The city lines are illustrative, not real boundaries. Municipality count from Miami-Dade County. Groundwater direction from the county and the US Geological Survey. Sea level ranges from the Southeast Florida Regional Climate Change Compact, measured from 2000.',
    replay: 'Replay the county system diagram',
  },
  'voluntary-fish-kill': {
    file: 'fish-kill',
    eyebrow: 'Fig. 03 / Connected',
    title: 'One event, many causes',
    caption: 'Miami-Dade County lists the conditions that came together in the northern bay in August 2020, in water already under stress from nutrient pollution and seagrass loss.',
    note: 'Conditions as Miami-Dade County lists them. Not ranked, weighted or measured.',
    replay: 'Replay the fish kill diagram',
  },
  'voluntary-g20-words': {
    file: 'g20-words',
    eyebrow: 'Fig. 04 / Read the text',
    title: 'What the G20 text says, and what it leaves out',
    caption: 'The September initiative commits to clean water for all. It also calls itself voluntary, non-prescriptive and non-normative, and on money it only encourages.',
    note: 'A word check of the published initiative text, as posted by the G20 Research Group at the University of Toronto. “Not in the text” means the word does not appear in it. The underline is ours.',
    replay: 'Replay the G20 word ledger',
  },
  'voluntary-two-ledgers': {
    file: 'two-ledgers',
    eyebrow: 'Fig. 05 / Two ledgers',
    title: 'They meet in the bay, not on paper',
    caption: 'The decrees count what has to be fixed, by when. The economic study counts what the bay supports in a year. Both are about the same water. They rarely share a page, here or anywhere.',
    note: 'Figures from Miami-Dade County’s consent decree program and its Biscayne Bay economic study (2022 economy). Yearly economic activity is not the value of the bay as an asset. A conceptual pairing, not an accounting statement.',
    replay: 'Replay the two ledgers',
  },
  'voluntary-two-timelines': {
    file: 'two-timelines',
    eyebrow: 'Fig. 06 / Two clocks',
    title: 'Binding at home, optional between nations',
    caption: 'While Miami-Dade moved from one court-entered decree to the next, and toward a state reuse deadline, global agreements could be joined, left unratified, walked away from or met on each country’s own terms.',
    note: 'Dates from Miami-Dade County, Florida Statutes section 403.086, the UN and the G20 text. 2027 is the compliance date in the county’s April 2022 schedule. Phone layout shows order, not spacing.',
    replay: 'Replay the two timelines',
  },
  'voluntary-since-kyoto': {
    file: 'since-kyoto',
    eyebrow: 'Fig. 07 / Since Kyoto',
    title: 'The agreements changed. The curve didn’t.',
    caption: 'Carbon dioxide in the air has risen every year since Kyoto was adopted. It only stops rising when net emissions get close to zero.',
    note: 'Yearly average carbon dioxide at Mauna Loa Observatory, NOAA Global Monitoring Laboratory. The 2025 value is preliminary. Before the industrial era the level was about 280. The vertical axis starts at 350 parts per million to show the change.',
    replay: 'Replay the carbon dioxide chart',
  },
  'voluntary-mandate': {
    file: 'mandate',
    eyebrow: 'Fig. 08 / Where it lands',
    title: 'Between nations, mostly voluntary. Within a nation, law.',
    caption: 'The consent decree and the outfall law come from the Clean Water Act and the Florida Legislature, not from any global agreement. None of the global agreements sets a deadline for a utility. The bill lands locally.',
    note: 'A simplified diagram. Utilities also draw on state and federal loans and grants. Program figures from Miami-Dade County.',
    replay: 'Replay the two columns',
  },
  'voluntary-nexus': {
    file: 'nexus',
    eyebrow: 'Fig. 09 / The center',
    title: 'The human race sits in the middle',
    caption: 'Air, water, food and climate are the natural assets every one of us lives on. Between nations, the commitments that protect them are mostly voluntary.',
    note: 'A conceptual diagram, not a model. Binding exceptions exist, such as the Montreal Protocol on the ozone layer. The AI reference is the 2023 Statement on AI Risk from the Center for AI Safety.',
    replay: 'Replay the natural assets diagram',
  },
  'voluntary-scoreboard': {
    file: 'scoreboard',
    eyebrow: 'Fig. 10 / Your move',
    title: 'Read the verb, then build the scoreboard',
    caption: 'Five steps any utility can take this quarter, treaty or no treaty.',
    note: 'A conceptual staircase drawn from the takeaways below. Not a legal standard.',
    replay: 'Replay the scoreboard test',
  },
};

export function inlineVoluntaryFigures(html) {
  for (const [id, meta] of Object.entries(voluntaryFigures)) {
    const read = suffix => readFileSync(resolve(base, `${meta.file}${suffix}.svg`), 'utf8');
    const stageId = `${id}-stage`;
    const markup = `<figure class="editorial-figure voluntary-figure" id="${id}"><div class="plate-surface"><p class="plate-eyebrow"><span>${meta.eyebrow}</span><span>The Systems Lens</span></p><h3>${meta.title}</h3><div class="diagram-stage" id="${stageId}"><div class="diagram-wide">${read('')}</div><div class="diagram-mobile">${read('-mobile')}</div></div><button class="figure-replay" type="button" aria-controls="${stageId}" aria-label="${meta.replay}" hidden>Replay diagram ↻</button></div><figcaption>${meta.caption}<span class="figure-note">${meta.note}</span></figcaption></figure>`;
    html = html.replace(new RegExp(`<figure class="editorial-figure voluntary-figure" id="${id}">[\\s\\S]*?<\\/figure>`), markup);
  }
  return html;
}
