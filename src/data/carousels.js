// The carousels that have gone out on LinkedIn and Instagram, newest first.
// Slides are the posted pages, saved as public/images/carousels/<id>/01.webp and up.
// Each entry in `slides` is the words on that slide, read aloud by screen readers.
// A carousel is added here only after it has been posted.
export const carousels = [
  {
    id: 'g20-voluntary',
    title: 'The G20 calls it voluntary. Here, it’s the law.',
    summary: 'Water reuse is optional in the G20’s text. In the county hosting the summit, it’s required.',
    date: '2026-12-15',
    dateLabel: 'December 15, 2026',
    article: { href: '/writing/g20-water-reuse-voluntary-miami-dade-law/', label: 'Read the full article' },
    posts: [{ label: 'See the post on LinkedIn', href: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:7538679478030569472' }],
    slides: [
      'The G20 calls it voluntary. Here, it’s the law. Water reuse is optional in the G20’s text. In the county hosting the summit, it’s required.',
      'Nature doesn’t do voluntary. A phone shows a National Weather Service tornado warning. It reached my phone at 1:13 AM, as I revised this piece. I won’t pin one storm on climate change. The timing made the point.',
      'Read the G20 text. In the text: “voluntary”, “non-prescriptive”, “non-normative”, “encourage” on finance. Not in the text: accountability, targets, metrics, reporting. The words that make a commitment real don’t appear in it.',
      'In the host county, reuse is the law. 1994: first federal consent decree, two more followed. 2013: third decree, $1.6 billion, 82 capital projects. 2025: state law reuse deadline, 60% of baseline outfall flow. 2027: decree compliance date, latest posted schedule. Dates. Dollar figures. A judge. Public status reports.',
      'Two ledgers. One bay. Counted in court: consent decrees since 1994, $1.6 billion, 82 capital projects, 2027 compliance date. Counted in a study: $64 billion in bay-related output, 448,000 jobs, 19% of the county economy in 2022. One counts what must be fixed. The other, what the bay supports.',
      'A quote: “We regulate the damage, but never book the natural asset.” Hardeep Anand, PE, APAS Consulting.',
      'Since Kyoto, still rising. A chart of carbon dioxide at Mauna Loa: 364 parts per million at Kyoto in 1997, 401 at Paris in 2015, 427 in 2025. Carbon dioxide in the air has gone up every year since Kyoto was adopted.',
      'The human race sits in the middle. A diagram places water, air, climate and food around the human race. We debate whether AI could end us. What we can’t live without runs mostly on voluntary pledges between nations.',
      'What binds anyone to do anything? Verb: “Encourage” is not “shall.” Find the sentence that binds someone by a date. Score: No metric, baseline or reporting date? Write your own. Money: A mandate without money becomes a rate increase.',
      'One question. If it’s voluntary at the top and mandatory at the bottom, who is really accountable for the water? Read the full piece at hardeepanand.com.',
    ],
  },
  {
    id: 'ground-operating-system',
    title: 'Nature already has an operating system.',
    summary: 'What work did the ground do for us before we paved it?',
    date: '2026-12-15',
    dateLabel: 'December 15, 2026',
    posts: [{ label: 'See the post on LinkedIn', href: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:7538603839185158144' }],
    slides: [
      'Nature already has an operating system. What work did the ground do for us before we paved it? The background is a satellite image of South Florida.',
      'Where does the rain go? Planted soil: water soaks in. Pavement: water runs off. The storm may last hours. Years of paving can leave more water running across the surface each time it rains.',
      'Where did the farmland go? Two satellite images of the same area near Homestead, Florida, in 1974 and 2023. Homestead is circled in gold. Compare the street grid. The colors alone can’t tell us how much water ran off.',
      'Same ground. Less room for rain. In the dry season there is more space above the groundwater. In the wet season there is less. Groundwater can rise closer to the surface, which leaves less soil available to store rain.',
      'Which season did we design for? Plan: find the groundwater level used to size the drain. Field: ask for readings from the same site in both seasons. Check: do the plan and both readings use the same reference elevation?',
      'A quote: “How much of our infrastructure expenditure is compensating for natural functions we have diminished or eliminated?” Hardeep Anand, PE, APAS Consulting.',
    ],
  },
  {
    id: 'one-cycle',
    title: 'Water is one cycle. We manage it in pieces.',
    summary: 'Nature already runs water as one system. Then we step in, and we split the work.',
    date: '2026-12-13',
    dateLabel: 'December 13, 2026',
    article: { href: '/writing/nature-already-has-the-math/', label: 'Read the essay behind it' },
    posts: [
      { label: 'See the post on LinkedIn', href: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:7537763427004350464/' },
      { label: 'See the post on Instagram', href: 'https://www.instagram.com/p/Dg4L7yJDRYg/' },
    ],
    slides: [
      'Start here. Water is one cycle. We manage it in pieces. Hardeep Anand, APAS Consulting.',
      'The cycle. Nature already runs water as one system: vapor, rain, runoff, rivers, infiltration, groundwater, aquifers. Rain falls. Some runs off. Some soaks in and becomes groundwater. Some feeds rivers. Some evaporates and returns as rain. Nothing in it is separate.',
      'Then we step in. Capture. Treat. Deliver. Collect. Clean. Return. Then the cycle takes it back.',
      'The split. And we split the work. Drinking water: Safe Drinking Water Act. Wastewater: Clean Water Act permit. Stormwater: a separate Clean Water Act permit. Separate laws. Separate permits. Separate programs.',
      'One storm. Five different problems. To residents: rain. To the sewers: infiltration and inflow. To the plant: peak flows. To compliance: permit risk. To finance: overtime and capital. Same storm. One connected system.',
      'From the essay. The opening of Nature Already Has the Math on The Systems Lens, with one line highlighted: Utilities do not manage isolated assets. They manage relationships inside the water cycle.',
      'What you get here. Water, explained as one system. We show the real document, and mark the line that matters. We explain real failures: what broke and what it cost. We test AI on real water work, and say where it falls short. Every claim has a source you can check. OneWater, by Hardeep Anand, APAS Consulting. Follow to see water as one system.',
    ],
  },
];

export const slideImage = (carousel, index) => `/images/carousels/${carousel.id}/${String(index + 1).padStart(2, '0')}.webp`;
