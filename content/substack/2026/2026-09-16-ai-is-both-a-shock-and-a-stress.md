---
title: AI Is Both a Shock and a Stress
subtitle: A resilience lens for utilities that do not have the luxury of denial.
deliverable: The Systems Lens article
status: DRAFT
presentation: illustrated
substack_url: https://www.thesystemslens.com/p/ai-is-both-a-shock-and-a-stress
seo_description: AI did not arrive overnight, but it reached utilities like a shock. A Systems Lens draft on resilience, water, data centers, data readiness, workforce learning, and why utilities must help shape the AI era.
---

<p class="first">AI did not start yesterday.</p>
<p>The field has roots that go back to the Dartmouth gathering in 1956, when researchers gave the work a name and began asking whether machines could simulate parts of human intelligence. Neural networks, expert systems, machine learning, deep learning, and all the waves in between have been moving for decades.</p>
<p>Yet for many utilities, and for many people working inside public infrastructure, AI still arrived like a thunderclap.</p>
<p>One day the conversation was about capital plans, aging assets, service levels, permits, staffing, cybersecurity, customer expectations, climate, and budgets. The next day every board packet, conference panel, vendor pitch, grant conversation, and executive question seemed to carry the same pressure: What are we doing with AI?</p>
<p>That is why I keep coming back to the language of resilience. In resilience work, we talk about shocks and stresses. A shock is sudden. A hurricane. A wildfire. A cyber incident. A major main break. A contamination event. A regulatory deadline that lands before the organization has built the muscle to respond.</p>
<p>A stress is slower. Population growth. Sea level rise. Chronic underinvestment. Aging pipes. Workforce retirements. Fragmented data. Deferred maintenance. Rising customer expectations. The stress may not make the evening news, but it weakens the system every day.</p>
<p>AI is unusual because it is both.</p>

<figure class="editorial-figure shockstress-figure" id="figure-1">
<div class="plate-surface">
<p class="plate-eyebrow"><span>Fig. 01 / Resilience lens</span><span>The Systems Lens</span></p>
<h3>AI sits where shock and stress meet</h3>
<div class="diagram-stage shockstress-stage" data-figure-animation>
<svg class="shockstress-svg diagram-wide" viewBox="0 0 820 420" role="img" aria-labelledby="shockstress-title shockstress-desc">
<title id="shockstress-title">AI as both shock and stress</title>
<desc id="shockstress-desc">A Systems Lens diagram showing sudden shocks on one side, chronic stresses on the other, and AI in the center as a pressure that behaves like both.</desc>
<defs>
<linearGradient id="ai-core-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
<stop offset="0%" stop-color="#174bc5"/>
<stop offset="100%" stop-color="#38a7ff"/>
</linearGradient>
<filter id="soft-cobalt-glow" x="-25%" y="-25%" width="150%" height="150%">
<feGaussianBlur stdDeviation="7" result="blur"/>
<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
</defs>
<rect x="1" y="1" width="818" height="418" rx="28" fill="transparent" stroke="var(--line)" stroke-width="1"/>
<g class="shockstress-band stress-motion">
<path d="M102 96 C178 64 257 67 328 118" fill="none" stroke="var(--figure-accent)" stroke-width="2" stroke-linecap="round" opacity=".65"/>
<path d="M100 321 C177 351 259 349 329 302" fill="none" stroke="var(--figure-accent)" stroke-width="2" stroke-linecap="round" opacity=".65"/>
<path d="M490 118 C563 68 641 64 718 96" fill="none" stroke="var(--figure-accent)" stroke-width="2" stroke-linecap="round" opacity=".65"/>
<path d="M492 302 C562 349 644 351 721 321" fill="none" stroke="var(--figure-accent)" stroke-width="2" stroke-linecap="round" opacity=".65"/>
</g>
<g class="shockstress-pill shock-motion" transform="translate(56 67)">
<rect width="220" height="58" rx="29" fill="rgba(23,75,197,.08)" stroke="var(--figure-accent)"/>
<text x="110" y="24" text-anchor="middle" class="shockstress-label">Hurricane</text>
<text x="110" y="43" text-anchor="middle" class="shockstress-micro">sudden shock</text>
</g>
<g class="shockstress-pill shock-motion delay-1" transform="translate(58 179)">
<rect width="215" height="58" rx="29" fill="rgba(23,75,197,.08)" stroke="var(--figure-accent)"/>
<text x="107.5" y="24" text-anchor="middle" class="shockstress-label">Cyber incident</text>
<text x="107.5" y="43" text-anchor="middle" class="shockstress-micro">abrupt disruption</text>
</g>
<g class="shockstress-pill shock-motion delay-2" transform="translate(57 292)">
<rect width="221" height="58" rx="29" fill="rgba(23,75,197,.08)" stroke="var(--figure-accent)"/>
<text x="110.5" y="24" text-anchor="middle" class="shockstress-label">Contamination event</text>
<text x="110.5" y="43" text-anchor="middle" class="shockstress-micro">public consequence</text>
</g>
<g class="shockstress-pill stress-motion" transform="translate(543 67)">
<rect width="220" height="58" rx="29" fill="rgba(23,75,197,.04)" stroke="var(--figure-accent)" opacity=".9"/>
<text x="110" y="24" text-anchor="middle" class="shockstress-label">Population growth</text>
<text x="110" y="43" text-anchor="middle" class="shockstress-micro">daily pressure</text>
</g>
<g class="shockstress-pill stress-motion delay-1" transform="translate(547 179)">
<rect width="215" height="58" rx="29" fill="rgba(23,75,197,.04)" stroke="var(--figure-accent)" opacity=".9"/>
<text x="107.5" y="24" text-anchor="middle" class="shockstress-label">Aging assets</text>
<text x="107.5" y="43" text-anchor="middle" class="shockstress-micro">slow weakness</text>
</g>
<g class="shockstress-pill stress-motion delay-2" transform="translate(543 292)">
<rect width="221" height="58" rx="29" fill="rgba(23,75,197,.04)" stroke="var(--figure-accent)" opacity=".9"/>
<text x="110.5" y="24" text-anchor="middle" class="shockstress-label">Sea level rise</text>
<text x="110.5" y="43" text-anchor="middle" class="shockstress-micro">long horizon</text>
</g>
<g class="ai-core shock-motion" filter="url(#soft-cobalt-glow)">
<circle cx="410" cy="210" r="90" fill="url(#ai-core-gradient)" opacity=".93"/>
<circle cx="410" cy="210" r="105" fill="none" stroke="var(--figure-accent)" stroke-width="1" opacity=".35"/>
<text x="410" y="200" text-anchor="middle" class="ai-core-title">AI</text>
<text x="410" y="228" text-anchor="middle" class="ai-core-subtitle">shock + stress</text>
</g>
<text x="165" y="387" text-anchor="middle" class="shockstress-caption">The sudden event asks for response.</text>
<text x="655" y="387" text-anchor="middle" class="shockstress-caption">The chronic pressure asks for endurance.</text>
</svg>
<svg class="shockstress-svg diagram-mobile" viewBox="0 0 380 620" role="img" aria-labelledby="shockstress-mobile-title shockstress-mobile-desc">
<title id="shockstress-mobile-title">AI as both shock and stress on phone</title>
<desc id="shockstress-mobile-desc">A mobile Systems Lens diagram showing AI in the middle of sudden shocks and chronic stresses.</desc>
<rect x="1" y="1" width="378" height="618" rx="24" fill="transparent" stroke="var(--line)" stroke-width="1"/>
<text x="190" y="48" text-anchor="middle" class="shockstress-caption">Sudden shocks</text>
<g class="shockstress-pill shock-motion" transform="translate(55 70)"><rect width="270" height="50" rx="25" fill="rgba(23,75,197,.08)" stroke="var(--figure-accent)"/><text x="135" y="31" text-anchor="middle" class="shockstress-label">Hurricane or wildfire</text></g>
<g class="shockstress-pill shock-motion delay-1" transform="translate(55 132)"><rect width="270" height="50" rx="25" fill="rgba(23,75,197,.08)" stroke="var(--figure-accent)"/><text x="135" y="31" text-anchor="middle" class="shockstress-label">Cyber incident</text></g>
<circle cx="190" cy="306" r="88" fill="var(--figure-accent)" opacity=".93"/>
<text x="190" y="296" text-anchor="middle" class="ai-core-title">AI</text>
<text x="190" y="324" text-anchor="middle" class="ai-core-subtitle">shock + stress</text>
<text x="190" y="455" text-anchor="middle" class="shockstress-caption">Chronic stresses</text>
<g class="shockstress-pill stress-motion" transform="translate(55 478)"><rect width="270" height="50" rx="25" fill="rgba(23,75,197,.04)" stroke="var(--figure-accent)"/><text x="135" y="31" text-anchor="middle" class="shockstress-label">Population growth</text></g>
<g class="shockstress-pill stress-motion delay-1" transform="translate(55 540)"><rect width="270" height="50" rx="25" fill="rgba(23,75,197,.04)" stroke="var(--figure-accent)"/><text x="135" y="31" text-anchor="middle" class="shockstress-label">Aging assets and data debt</text></g>
</svg>
</div>
<button class="figure-replay" type="button" data-replay-figure>Replay diagram</button>
</div>
<figcaption>AI behaves like an acute demand and a chronic operating pressure. A resilient utility learns to read both signals at the same time.</figcaption>
</figure>

<blockquote class="pullquote"><span class="pq-mark" aria-hidden="true">“</span><p>AI arrives like a shock, then stays like a stress. That is the resilience test.</p><cite class="pq-cite"><span class="pq-name">Hardeep Anand</span><span class="pq-publication">The Systems Lens</span></cite></blockquote>

<h2>The shock is the speed</h2>
<p>The shock is not that the science appeared overnight. It did not. The shock is that the expectations reached the operating floor before most organizations had time to build the conditions for responsible use.</p>
<p>People saw tools make images, summarize documents, write code, draft emails, search records, and answer questions with a level of fluency that felt impossible only a few years earlier. Some of it was useful. Some of it was entertaining. Some of it was risky. A lot of it was impressive enough to move the conversation from curiosity to pressure.</p>
<p>That pressure matters in utilities because we do not operate in a sandbox. A water utility, a wastewater utility, a stormwater agency, a power utility, a public works department, a regulator, and a local government are all dealing with real public consequences. The work touches health, service continuity, affordability, economic development, environmental protection, public trust, and emergency response.</p>
<p>So when AI arrives in that world, the first question cannot be, "Which tool did we buy?" The first question has to be, "Which decision are we trying to make better, and do we have the data, people, governance, and accountability to use this responsibly?"</p>

<h2>The stress is the foundation underneath</h2>
<p>The stress is the long list of conditions that AI exposes.</p>
<p>If asset records are incomplete, AI does not magically create institutional memory. If work orders are inconsistent, AI does not magically know what really happened in the field. If customer data, hydraulic models, SCADA signals, lab data, GIS, permits, inspections, and capital plans live in separate worlds, AI will inherit that separation. If ownership is unclear, the model may be fast while the organization remains uncertain.</p>
<p>That is why I am careful with the phrase "AI ready." Too often it sounds like a software readiness question. To me, it is a systems readiness question.</p>
<p>Can we trace a number back to its source? Can we explain how a record changed? Can we tell who owns the definition? Can we see which decision depends on that data? Can a field person, analyst, manager, engineer, finance lead, and executive look at the same evidence and understand their part of the story?</p>
<p>When we cannot do those things, AI becomes another layer of confidence placed on top of uncertainty. That is not resilience. That is speed without steering.</p>

<figure class="editorial-figure shockstress-figure" id="figure-2">
<div class="plate-surface">
<p class="plate-eyebrow"><span>Fig. 02 / Utility reality</span><span>The Systems Lens</span></p>
<h3>The pressure does not land in one department</h3>
<div class="diagram-stage shockstress-stage" data-figure-animation>
<svg class="shockstress-svg diagram-wide" viewBox="0 0 820 440" role="img" aria-labelledby="utility-stack-title utility-stack-desc">
<title id="utility-stack-title">AI pressure across utility systems</title>
<desc id="utility-stack-desc">A Systems Lens diagram showing AI expectations touching technology, water, workforce, governance, money, and public outcomes.</desc>
<rect x="1" y="1" width="818" height="438" rx="28" fill="transparent" stroke="var(--line)" stroke-width="1"/>
<g transform="translate(78 55)">
<path class="stack-flow stress-motion" d="M70 74 C180 20 274 20 352 74 S535 130 660 74" fill="none" stroke="var(--figure-accent)" stroke-width="3" stroke-linecap="round" opacity=".62"/>
<g class="stack-node shock-motion" transform="translate(0 37)"><circle cx="70" cy="70" r="58" fill="rgba(23,75,197,.09)" stroke="var(--figure-accent)"/><text x="70" y="62" text-anchor="middle" class="shockstress-label">AI</text><text x="70" y="82" text-anchor="middle" class="shockstress-micro">expectation</text></g>
<g class="stack-node shock-motion delay-1" transform="translate(148 0)"><circle cx="70" cy="70" r="58" fill="rgba(23,75,197,.05)" stroke="var(--figure-accent)"/><text x="70" y="62" text-anchor="middle" class="shockstress-label">Data</text><text x="70" y="82" text-anchor="middle" class="shockstress-micro">centers</text></g>
<g class="stack-node shock-motion delay-2" transform="translate(296 38)"><circle cx="70" cy="70" r="58" fill="rgba(23,75,197,.05)" stroke="var(--figure-accent)"/><text x="70" y="62" text-anchor="middle" class="shockstress-label">Water</text><text x="70" y="82" text-anchor="middle" class="shockstress-micro">and power</text></g>
<g class="stack-node stress-motion delay-1" transform="translate(444 83)"><circle cx="70" cy="70" r="58" fill="rgba(23,75,197,.05)" stroke="var(--figure-accent)"/><text x="70" y="62" text-anchor="middle" class="shockstress-label">Workforce</text><text x="70" y="82" text-anchor="middle" class="shockstress-micro">learning</text></g>
<g class="stack-node stress-motion delay-2" transform="translate(592 37)"><circle cx="70" cy="70" r="58" fill="rgba(23,75,197,.09)" stroke="var(--figure-accent)"/><text x="70" y="62" text-anchor="middle" class="shockstress-label">Public</text><text x="70" y="82" text-anchor="middle" class="shockstress-micro">outcomes</text></g>
</g>
<g class="accountability-bar stress-motion" transform="translate(113 296)">
<rect width="594" height="70" rx="35" fill="rgba(23,75,197,.05)" stroke="var(--figure-accent)"/>
<text x="297" y="30" text-anchor="middle" class="shockstress-label">Governance, funding, permits, lineage, monitoring, training</text>
<text x="297" y="52" text-anchor="middle" class="shockstress-micro">the invisible work that makes adoption responsible</text>
</g>
</svg>
<svg class="shockstress-svg diagram-mobile" viewBox="0 0 380 650" role="img" aria-labelledby="utility-stack-mobile-title utility-stack-mobile-desc">
<title id="utility-stack-mobile-title">AI pressure across utility systems on phone</title>
<desc id="utility-stack-mobile-desc">A stacked mobile diagram showing AI expectation, data centers, utility systems, workforce learning, and public outcomes.</desc>
<rect x="1" y="1" width="378" height="648" rx="24" fill="transparent" stroke="var(--line)" stroke-width="1"/>
<g transform="translate(55 54)">
<path class="stack-flow stress-motion" d="M135 50 L135 420" fill="none" stroke="var(--figure-accent)" stroke-width="3" stroke-linecap="round" opacity=".48"/>
<g class="shock-motion"><rect width="270" height="70" rx="35" fill="rgba(23,75,197,.09)" stroke="var(--figure-accent)"/><text x="135" y="30" text-anchor="middle" class="shockstress-label">AI expectation</text><text x="135" y="51" text-anchor="middle" class="shockstress-micro">boardroom pressure</text></g>
<g class="shock-motion delay-1" transform="translate(0 94)"><rect width="270" height="70" rx="35" fill="rgba(23,75,197,.05)" stroke="var(--figure-accent)"/><text x="135" y="30" text-anchor="middle" class="shockstress-label">Data centers</text><text x="135" y="51" text-anchor="middle" class="shockstress-micro">real utility interfaces</text></g>
<g class="shock-motion delay-2" transform="translate(0 188)"><rect width="270" height="70" rx="35" fill="rgba(23,75,197,.05)" stroke="var(--figure-accent)"/><text x="135" y="30" text-anchor="middle" class="shockstress-label">Water and power</text><text x="135" y="51" text-anchor="middle" class="shockstress-micro">operating consequences</text></g>
<g class="stress-motion delay-1" transform="translate(0 282)"><rect width="270" height="70" rx="35" fill="rgba(23,75,197,.05)" stroke="var(--figure-accent)"/><text x="135" y="30" text-anchor="middle" class="shockstress-label">Workforce learning</text><text x="135" y="51" text-anchor="middle" class="shockstress-micro">capability that lasts</text></g>
<g class="stress-motion delay-2" transform="translate(0 376)"><rect width="270" height="70" rx="35" fill="rgba(23,75,197,.09)" stroke="var(--figure-accent)"/><text x="135" y="30" text-anchor="middle" class="shockstress-label">Public outcomes</text><text x="135" y="51" text-anchor="middle" class="shockstress-micro">trust, service, resilience</text></g>
</g>
<text x="190" y="558" text-anchor="middle" class="shockstress-caption">Governance, funding, lineage, monitoring, training</text>
<text x="190" y="584" text-anchor="middle" class="shockstress-caption small">the invisible work that makes adoption responsible</text>
</svg>
</div>
<button class="figure-replay" type="button" data-replay-figure>Replay diagram</button>
</div>
<figcaption>AI pressure touches physical systems, data systems, financial systems, and people. Treating it as a technology question alone leaves too much of the system unseen.</figcaption>
</figure>

<h2>The water conversation needs more maturity</h2>
<p>We also need to be honest about the physical footprint of AI. Data centers are not abstractions. They land in places. They ask for power, land, cooling, water, sewer coordination, permits, monitoring, and trust.</p>
<p>There was a recent example in Cheyenne, Wyoming, where public reporting described a dispute around bacterial contamination connected to data center wastewater and a contractor working on a Meta project. The details matter, and the parties have disputed responsibility through the proper process. I do not want to flatten a specific local issue into a slogan.</p>
<p>The larger lesson is still clear. AI infrastructure creates utility-facing consequences. Somebody has to understand the discharge. Somebody has to understand the reuse system. Somebody has to understand what is entering a treatment plant, what is going downstream, what the public needs to know, and how monitoring should work before a problem becomes a headline.</p>
<p>That is the mature conversation.</p>
<p>I am also not interested in the lazy version of this debate where we pretend that data centers are the only water challenge in the world. Water is already under pressure. Most of the planet's water is saline. The usable freshwater that people can practically depend on is a tiny fraction of the whole. Utilities were already dealing with scarcity, growth, treatment requirements, climate volatility, affordability, and trust before AI became the latest headline.</p>
<p>So yes, AI infrastructure needs scrutiny. It also needs good governance, good permitting, clear data, better monitoring, and utilities at the table early. A hacker can adopt technology for us if we refuse to understand it. A developer can shape infrastructure around us if we stay passive. A vendor can define readiness for us if we never define it ourselves.</p>
<p>We should not be passive recipients.</p>

<h2>Denial is not a resilience strategy</h2>
<p>There is a temptation to turn this into a simple argument against AI. I do not share that view.</p>
<p>AI is already helping people see patterns in geospatial data, inspect infrastructure from imagery, make better use of remote sensing, understand climate risk, detect anomalies, support healthcare research, read large bodies of technical information, and accelerate scientific discovery. Space observation, earth observation, emergency response, public health, and infrastructure planning will all be shaped by these capabilities.</p>
<p>The race is real. The innovation is real. The opportunity is real.</p>
<p>What I do not accept is a world where utilities are told to simply receive the technology after someone else has made the important decisions. Public infrastructure deserves a voice in how AI is designed, governed, procured, permitted, monitored, explained, and taught.</p>
<p>Federal AI governance has already moved from conversation into formal public administration. OMB Memorandum M-24-10, issued in 2024, pushed federal agencies toward AI governance, inventories, risk management, and accountability for uses that affect safety and rights. The specific policy environment will keep changing, but the signal is unmistakable: AI is no longer a novelty. It is entering the machinery of public responsibility.</p>
<p>Utilities need their own version of that seriousness. Practical, right-sized, and grounded in operations.</p>

<figure class="editorial-figure shockstress-figure" id="figure-3">
<div class="plate-surface">
<p class="plate-eyebrow"><span>Fig. 03 / Stewardship</span><span>The Systems Lens</span></p>
<h3>From recipient to steward</h3>
<div class="diagram-stage shockstress-stage" data-figure-animation>
<svg class="shockstress-svg diagram-wide" viewBox="0 0 820 430" role="img" aria-labelledby="stewardship-title stewardship-desc">
<title id="stewardship-title">From passive recipient to active steward</title>
<desc id="stewardship-desc">A Systems Lens diagram showing a utility moving from passive reception of AI tools to active stewardship through learning, governance, data readiness, and operational use.</desc>
<rect x="1" y="1" width="818" height="428" rx="28" fill="transparent" stroke="var(--line)" stroke-width="1"/>
<path class="stewardship-river stress-motion" d="M98 216 C188 145 260 286 352 210 C450 130 515 300 612 218 C662 176 700 168 742 184" fill="none" stroke="var(--figure-accent)" stroke-width="5" stroke-linecap="round" opacity=".72"/>
<path class="stewardship-river-light stress-motion delay-1" d="M98 242 C188 171 260 312 352 236 C450 156 515 326 612 244 C662 202 700 194 742 210" fill="none" stroke="var(--figure-accent)" stroke-width="2" stroke-linecap="round" opacity=".26"/>
<g class="stewardship-card shock-motion" transform="translate(56 66)">
<rect width="185" height="108" rx="18" fill="rgba(23,75,197,.06)" stroke="var(--figure-accent)"/>
<text x="92.5" y="40" text-anchor="middle" class="shockstress-label">Receive tools</text>
<text x="92.5" y="67" text-anchor="middle" class="shockstress-micro">curiosity, pressure, demos</text>
</g>
<g class="stewardship-card shock-motion delay-1" transform="translate(318 250)">
<rect width="185" height="108" rx="18" fill="rgba(23,75,197,.06)" stroke="var(--figure-accent)"/>
<text x="92.5" y="34" text-anchor="middle" class="shockstress-label">Build readiness</text>
<text x="92.5" y="61" text-anchor="middle" class="shockstress-micro">data, lineage, owners</text>
<text x="92.5" y="82" text-anchor="middle" class="shockstress-micro">training, guardrails</text>
</g>
<g class="stewardship-card shock-motion delay-2" transform="translate(579 65)">
<rect width="185" height="108" rx="18" fill="rgba(23,75,197,.11)" stroke="var(--figure-accent)"/>
<text x="92.5" y="40" text-anchor="middle" class="shockstress-label">Steward outcomes</text>
<text x="92.5" y="67" text-anchor="middle" class="shockstress-micro">service, trust, resilience</text>
</g>
<circle class="stewardship-dot shock-motion" cx="98" cy="216" r="7" fill="var(--figure-accent)"/>
<circle class="stewardship-dot shock-motion delay-1" cx="352" cy="210" r="7" fill="var(--figure-accent)"/>
<circle class="stewardship-dot shock-motion delay-2" cx="612" cy="218" r="7" fill="var(--figure-accent)"/>
<text x="410" y="392" text-anchor="middle" class="shockstress-caption">Learning is the bridge between pressure and capability.</text>
</svg>
<svg class="shockstress-svg diagram-mobile" viewBox="0 0 380 620" role="img" aria-labelledby="stewardship-mobile-title stewardship-mobile-desc">
<title id="stewardship-mobile-title">From passive recipient to active steward on phone</title>
<desc id="stewardship-mobile-desc">A mobile diagram showing three steps: receive tools, build readiness, and steward outcomes.</desc>
<rect x="1" y="1" width="378" height="618" rx="24" fill="transparent" stroke="var(--line)" stroke-width="1"/>
<path class="stewardship-river stress-motion" d="M190 72 C120 158 262 215 190 302 C118 389 258 441 190 540" fill="none" stroke="var(--figure-accent)" stroke-width="5" stroke-linecap="round" opacity=".72"/>
<g class="stewardship-card shock-motion" transform="translate(67 58)"><rect width="246" height="92" rx="18" fill="rgba(23,75,197,.06)" stroke="var(--figure-accent)"/><text x="123" y="39" text-anchor="middle" class="shockstress-label">Receive tools</text><text x="123" y="63" text-anchor="middle" class="shockstress-micro">curiosity, pressure, demos</text></g>
<g class="stewardship-card shock-motion delay-1" transform="translate(67 260)"><rect width="246" height="98" rx="18" fill="rgba(23,75,197,.06)" stroke="var(--figure-accent)"/><text x="123" y="34" text-anchor="middle" class="shockstress-label">Build readiness</text><text x="123" y="58" text-anchor="middle" class="shockstress-micro">data, lineage, owners</text><text x="123" y="78" text-anchor="middle" class="shockstress-micro">training, guardrails</text></g>
<g class="stewardship-card shock-motion delay-2" transform="translate(67 460)"><rect width="246" height="92" rx="18" fill="rgba(23,75,197,.11)" stroke="var(--figure-accent)"/><text x="123" y="39" text-anchor="middle" class="shockstress-label">Steward outcomes</text><text x="123" y="63" text-anchor="middle" class="shockstress-micro">service, trust, resilience</text></g>
</svg>
</div>
<button class="figure-replay" type="button" data-replay-figure>Replay diagram</button>
</div>
<figcaption>Utilities do not need to chase every tool. They need a practiced path from pressure to judgment, from judgment to use, and from use to public value.</figcaption>
</figure>

<h2>What we should build now</h2>
<p>The preparation does not have to begin with a giant transformation program. It can begin with one consequential decision.</p>
<p>Pick a decision that matters: which assets to renew, which basin to investigate, which anomaly deserves field verification, which discharge condition requires attention, which customer pattern needs explanation, which permit risk should be escalated, which capital project deserves funding.</p>
<p>Then ask the Systems Lens questions around that decision.</p>
<p>What data feeds it? Who owns each source? What does each term mean? Where does the record change? Which transformations happen before leadership sees the number? Which anomalies should be investigated? Which assumptions are old? Which risks are safety related, rights related, financial, operational, environmental, or reputational? Which human review has to stay in the loop?</p>
<p>That is data governance in motion. That is AI governance in motion. That is workforce development in motion.</p>
<p>This is also where learning becomes more than a nice idea. We cannot treat training as a one-time event, and we cannot treat AI as a collection of sporadic tools. The real work is weaving new capability into the experience people already have. An operator's eye. An engineer's judgment. A finance lead's discipline. A regulator's responsibility. A manager's ability to connect dots across departments. A board's duty to ask better questions.</p>
<p>Learning never stops because the system never stops changing.</p>

<div class="related-essay-card" aria-label="Related Systems Lens article">
<span>Read next</span>
<a href="/writing/fifty-steps-back/">Fifty Steps Back, Five Hundred Steps Forward</a>
<p>If this article names the pressure, that essay is the preparation plan: start with one decision, follow the data behind it, and build the foundation before accelerating.</p>
</div>

<h2>Ten steps back, fifty steps forward</h2>
<p>We do not have the luxury of a sabbatical from change. AI, cyber exposure, infrastructure demand, climate volatility, and public expectations are moving too quickly. We also do not have the luxury of bouncing forward blindly.</p>
<p>That is the tension. We need enough step-back discipline to see the system, and enough step-forward courage to move.</p>
<p>For utilities, the next era will reward organizations that can connect the uncomfortable topics to everyday management: AI governance, data governance, lineage, anomaly detection, cybersecurity, water quality, permitting, workforce learning, budgets, accountability, and outcomes. Put those in separate boxes and the organization stays fragmented. Bring them into one operating conversation and the work becomes possible.</p>
<p>Resilience is not a poster word. It is the daily practice of seeing where the system is vulnerable, building the relationships to respond, and strengthening the weakest link before it breaks.</p>
<p>AI is a shock. AI is a stress. More importantly, AI is a mirror. It shows us where our systems are connected, where they are fragile, and where we have to learn together.</p>

<section class="article-takeaways" id="takeaways">
<h2>Takeaways to carry into the next meeting</h2>
<p class="takeaways-intro">Use these as working prompts. They are meant to help a utility start a practical conversation, not win a slogan contest.</p>
<ol class="takeaways-list">
<li><strong>Name the pressure before naming the tool.</strong> Ask whether AI is showing up as a sudden shock, a chronic stress, or both. That simple distinction changes the response.</li>
<li><strong>Start with one decision that matters.</strong> A utility does not become AI ready in the abstract. It becomes ready around real decisions, real records, real owners, and real consequences.</li>
<li><strong>Bring utilities to the AI infrastructure table early.</strong> Data centers and AI infrastructure create water, wastewater, power, permitting, monitoring, and trust questions. Utilities should help shape those conversations before the system is already built.</li>
<li><strong>Treat learning as operating capability.</strong> Training is not a side event. It is how people connect new tools to field experience, engineering judgment, finance discipline, governance, and public responsibility.</li>
<li><strong>Use governance as a bridge, not a brake.</strong> Data lineage, ownership, risk review, and human judgment are how we move with confidence. They help the organization act faster because the evidence is clearer.</li>
</ol>
<p class="takeaways-question"><strong>Question for the next meeting</strong>Are we shaping the AI pressure coming at us, or simply receiving it?</p>
<p class="takeaways-attribution">The Systems Lens by Hardeep Anand. Discuss this essay on Substack: https://www.thesystemslens.com/p/ai-is-both-a-shock-and-a-stress</p>
</section>

<h2>Sources and working notes</h2>
<p>This draft uses the resilience language of shocks and stresses to frame utility readiness. Historical AI context comes from Dartmouth's account of the 1956 AI gathering and the naming of the field. Water availability framing follows USGS water distribution materials, especially the distinction between total water, freshwater, and the much smaller share that is readily accessible. The federal governance reference is OMB Memorandum M-24-10 as cataloged by GAO. The Cheyenne discussion is based on public reporting from Wyoming Public Media and Cowboy State Daily about the disputed data center wastewater contamination matter. The article uses that case as an infrastructure-governance signal, not as a final finding about legal responsibility.</p>

<p><a href="https://ai.dartmouth.edu/our-story">Dartmouth on AI history</a> · <a href="https://www.usgs.gov/water-science-school/science/how-much-water-there-earth">USGS water distribution</a> · <a href="https://www.gao.gov/fedrules/210521">GAO record for OMB M-24-10</a> · <a href="https://www.wyomingpublicmedia.org/natural-resources-energy/2026-07-21/meta-appeals-board-of-public-utilities-notice-of-violation-regarding-bacterial-contamination">Wyoming Public Media on Cheyenne wastewater dispute</a> · <a href="https://cowboystatedaily.com/2026/07/20/public-not-informed-earlier-of-wastewater-contamination-because-it-was-low-risk/">Cowboy State Daily timeline and public notice reporting</a></p>
