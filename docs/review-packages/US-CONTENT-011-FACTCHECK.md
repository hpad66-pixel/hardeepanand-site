# Final QA/QC fact check: "What's Voluntary Is Voluntary" package

Checked: December 15, 2026. Read-only. All browser tabs I opened are closed.

Files checked, from the current versions:
1. Article: /Users/apas/Documents/Github/hardeepanand-site-g20/content/substack/2026/2026-12-15-whats-voluntary-is-voluntary.md
2. Figure titles, captions and notes: /Users/apas/Documents/Github/hardeepanand-site-g20/src/lib/voluntary-figures.js
3. Figure labels and descriptions: /Users/apas/Documents/Github/hardeepanand-site-g20/scripts/build-voluntary-figures.mjs (both layouts)
4. LinkedIn post and comments: /Users/apas/Documents/Github/APAS Academy Learn World/faceless-studio/drafts/g20-voluntary-linkedin-post.md

Location codes: **A** = article, **F1–F10** = figure number, **L** = LinkedIn.

Verdicts:
- **Confirmed**: matches a primary source.
- **Wrong**: contradicted by the source.
- **Overstated**: says more than the source supports.
- **Unsupported**: no source supports it, or the link fails.
- **Not checkable**: the author's own experience, an opinion, or a metaphor.

## 1. Claim ledger

| # | Exact words | Where | Source and exact locator | Supporting quote or data value | Verdict | Fix |
|---|---|---|---|---|---|---|
| 1 | "The G20's water reuse initiative calls itself voluntary." / "Its water reuse initiative calls itself voluntary." | A subtitle, A seo_description, L line 1 | G20 Water Reuse Initiative, https://www.g20.utoronto.ca/2026/260915-water-reuse-initiative.html, paragraph after the numbered list | "is voluntary, non-prescriptive, and non-normative" | Confirmed | |
| 2 | "In the county hosting the summit, reuse is the law." | A subtitle, L line 1 | Fla. Stat. 403.086 (2025), https://www.flsenate.gov/Laws/Statutes/2025/403.086, para (c)1 | Utilities with an ocean outfall permit on July 1, 2008 "must install ... a functioning reuse system ... by December 31, 2025" | Confirmed | |
| 3 | "The G20 meets in Miami." | A seo_description | CBS Miami live updates (opening bullets); G20 Research Group summit page, https://www.g20.utoronto.ca/summits/2026miami.html | "Monday, Dec. 14, and Tuesday, Dec. 15, at Trump National Doral Miami" | Confirmed | |
| 4 | "Miami-Dade's water commitments answer to a federal court." | A seo_description | consent-decree.page (court orders of April 9, 2014); Fla. Stat. 403.086 | The wastewater decree answers to the court. The outfall and reuse duties come from state law and are enforced by FDEP. | Overstated | "Miami-Dade's sewer commitments answer to a federal court." |
| 5 | "At 1:13 this morning ... National Weather Service. Tornado warning." | A para 1; F1 labels and note ("1:13 AM · National Weather Service"; "issued December 15, 2026, at 1:13 AM EST"); L para 3 | NWS Miami Tornado Warning, api.weather.gov/products/88e23b7d-f253-4c24-a49f-92370a2831ae (header) | "Tornado Warning / National Weather Service Miami FL / 113 AM EST Tue Dec 15 2026" | Confirmed | Time-sensitive; see section 4. |
| 6 | "Take shelter now." | A para 1; F1 label; F1 caption; F1 desc; L para 3 | NWS WEA message templates, https://www.weather.gov/wrn/wea360 ("Tornado Warning", English Short Message) | "NWS: TORNADO WARNING in this area til 12:15PM CST. Take shelter now. Check media." | Confirmed | Note: this is the phone (WEA) wording. The warning text itself says to move to an interior room. |
| 7 | "Radar showed rotation over Hollywood, in Broward County, moving northeast." / "Radar-indicated rotation over Hollywood, Broward" / "for southern Broward" | A para 1; F1 labels, note and desc; L para 3 | Same warning, body text | "Southern Broward County"; "located over Oak Point, or over Hollywood, moving northeast at 25 mph"; "SOURCE...Radar indicated rotation." | Confirmed | |
| 8 | "Next door, Miami-Dade, where the G20 leaders meet for their final day, was under a tornado watch." | A para 1; L para 3 ("meet today") | SPC Tornado Watch 729, SEL9 issued 11:00 PM EST Dec 14; WOU9 outline update at 1:23 AM EST, api.weather.gov/products/886c6aa6-340d-4c47-935b-62357ff8e2f6 | "TORNADO WATCH 729 REMAINS IN EFFECT UNTIL 300 AM EST ... BROWARD MIAMI-DADE PALM BEACH" | Confirmed | Time-sensitive. The watch was cancelled early, at 1:58 AM EST, but it covered Miami-Dade at 1:13. |
| 9 | "while I was revising this piece, my phone lit up" | A para 1; L para 3 | Author's experience | n/a | Not checkable | |
| 10 | "I won't pin one storm on climate change. That's not how the science works." | A para 2; L para 3 | Opinion | n/a | Not checkable | |
| 11 | "If you want to see nearly every shock and stress a water system can face, in one county, come here." | A para 3; L para 4 | Opinion | n/a | Not checkable | |
| 12 | "It's home to about 2.8 million people." | A para 4 | US Census Bureau Vintage 2025, co-est2025-alldata.csv, Miami-Dade row, POPESTIMATE2025; linked page "County Population Totals: 2020-2025" | 2,802,029 (July 1, 2025) | Confirmed | |
| 13 | "Biscayne Bay runs almost the entire length of the county, from Haulover Inlet to Key Largo." | A para 4; L para 5 | economic-study.page, "Biscayne Bay Information" | "extending almost the entire length of Miami-Dade County, from Haulover Inlet north to Key Largo in the south" | Confirmed | |
| 14 | "$64 billion in output, 448,000 jobs and $4 billion in tax revenue" | A para 4; F5 labels and desc; L para 5 ($64B, 448,000) | economic-study.page, "Overall Economic Impact" | "$64 billion in economic output ... 448,000 jobs, and $4 billion in tax revenue" | Confirmed | |
| 15 | "That was 19 percent of the county's economy in 2022." / "19% of the county economy" / "nearly a fifth" | A paras 4 and 7; F5 label and desc; L para 5 | Same section | "19% of Miami-Dade County's economy in 2022" | Confirmed | |
| 16 | "The county's own economic study" | A para 4; L para 5 | economic-study.page, "Study Background" | "Miami-Dade County partnered with the South Florida Water Management District" | Confirmed | |
| 17 | "The county says it plainly: the environment is the economy." / "The environment is the economy." | A para 4; L para 5 | https://www.miamidade.gov/global/environment/biscayne-bay/home.page, "Biscayne Bay Economic Study" panel | "The environment is the economy, and Biscayne Bay is the blue heart of our community." | Confirmed | Optional in LinkedIn: attribute it ("as the county says"). My earlier report wrongly said the county never uses this phrase; this page does. |
| 18 | "10 to 17 inches of sea level rise by 2040, and 21 to 54 inches by 2070, measured from 2000" | A para 5; F2 labels and desc | Compact, climate-indicators-sea-level-rise page, 2019 projection paragraph | "10 to 17 inches by 2040 and 21 to 54 inches by 2070 (above the 2000 mean sea level in Key West, Florida)" | Confirmed | |
| 19 | "The region plans for ..." | A para 5 | Same page, late-2024 review paragraph | "guidance for the continued use of the 2019 Regionally Unified Projection ... as a basis for resilience planning" | Confirmed | |
| 20 | "Under all of it sits the same porous limestone and the same groundwater, tied to the same bay." | A para 5 | WASD, water-supply-and-treatment.page ("Biscayne Aquifer"); USGS HA 730-G, Biscayne aquifer ("Hydrogeologic Units"; Introduction) | "Comprised of porous rock"; "highly permeable limestone"; "The aquifer extends beneath Biscayne Bay" | Confirmed | |
| 21 | "34 municipalities and unincorporated Miami-Dade" | A para 5; F2 caption, labels, note and desc | https://www.miamidade.gov/global/management/municipalities.page, para 2 and list | "home to 34 incorporated municipalities, cities, towns and villages, as well as to unincorporated communities and neighborhoods" (34 listed) | Confirmed | |
| 22 | "The water doesn't see a single one of them. We can't divide water by political boundaries." / "City lines stop at the surface" | A para 5; F2 label | Metaphor and opinion | n/a | Not checkable | |
| 23 | "In August 2020, a fish kill hit the northern bay." | A para 6; F3 labels and caption | fish-kills.page, para 1 | "fish kill that occurred in Biscayne Bay during August 2020"; "poor circulation in the northern basin" | Confirmed | |
| 24 | Causes: "very low tides, light winds, poor circulation, high temperatures and large stormwater discharges from the canal system" | A para 6; F3 labels and desc | Same paragraph | "extremely low tides, low wind velocities, poor circulation ... high ambient air/water temperatures, and large stormwater discharges from the drainage canal system" | Confirmed | |
| 25 | "vulnerable to nutrient pollution from the watershed and had seen significant seagrass loss" / "already under stress from nutrient pollution and seagrass loss" | A para 6; F3 label, caption and desc | Same paragraph | "vulnerable to nutrient pollution from the watershed and has experienced significant seagrass loss" | Confirmed | |
| 26 | "In September, at the G20 energy ministers' meeting in Houston, one outcome was about water: the G20 Water Reuse Initiative." | A para 8; F1 label "September · G20, Houston"; F6 "2026 G20 water reuse"; L para 6 | G20 text, header | "G20 Energy Abundance Ministerial Statement / Pillar II: G20 Water Reuse Initiative / Houston, Texas, September 15, 2026" | Confirmed | |
| 27 | "It's about reusing treated water in energy production, manufacturing, agriculture, municipal water management and data centers." | A para 8 | G20 text, numbered list item 5 | "high water-use sectors including, as appropriate, energy production, manufacturing, agriculture, municipal water management and data centers" | Confirmed | |
| 28 | "The G20 stands committed to clean water for all." / "“clean water for all”" / "commits to clean water for all" | A para 8 (quote); F4 label, caption and desc | G20 text, para 1 | "The G20 stands committed to clean water for all" | Confirmed | Word for word. |
| 29 | "voluntary, non-prescriptive, and non-normative," | A para 9; F1 label; F4 labels; F8 label ("voluntary, non-prescriptive"); L para 6 | G20 text, para after the list (PDF p. 2) | "is voluntary, non-prescriptive, and non-normative" | Confirmed | Word for word, lowercase as in the source. F8 shortens it, which is fine. |
| 30 | "does not seek to develop international standards, benchmarks, or requirements in our respective domestic regulations." | A para 9; L para 6 | Same sentence | Identical wording | Confirmed | |
| 31 | "In other words, binding rules are each country's own business." | A para 9 | G20 text, para 1 and the "We recall" sentence | "Fully respective of national sovereignty"; it does not seek "requirements in our respective domestic regulations" | Confirmed | A fair paraphrase. |
| 32 | "accountability, targets, metrics, reporting. None of them appear in the text." | A para 10; F4 labels, note and desc; L note | Word search of the full G20 text (HTML) plus a visual check of the 3-page official PDF | 0 hits each for accountab-, target, metric, report- (the only "target" hits are HTML link code) | Confirmed | |
| 33 | the text lists this under "G20 Voluntary Actions": "Encourage improved conditions for mobilizing finance from all sources." | A para 10; F4 "“encourage” on finance"; L para 6 | G20 text, "G20 Voluntary Actions", second-to-last bullet (PDF p. 3) | "Encourage improved conditions for mobilizing finance from all sources to support investment in quality water reuse infrastructure and technologies;" | Confirmed | Word for word and capitalization right. The quote stops before "to support investment..."; an ellipsis would be stricter but is optional. |
| 34 | "The county describes its Water and Sewer Department as the largest water and sewer utility in the southeastern United States." | A para 12 | ocean-outfall-legislation.page, para 2 | "As the largest water and sewer utility in the southeastern United States." | Confirmed | Now correctly attributed to the county. |
| 35 | "It serves nearly 2.4 million residents." | A para 12 | Same page; water/home.page | "serves nearly 2.4 million residents" | Confirmed | |
| 36 | "the system had 1,035 pump stations and nearly 6,000 miles of collection and transmission lines" | A para 12 | consent-decree-signed.pdf, PDF p. 5 (docket p. 5 of 101) | "1,035 Pump Stations ... total collection and transmission system of nearly 6,000 miles" | Confirmed | |
| 37 | "It has worked under federal consent decrees since 1994." / "Consent decrees since 1994" | A para 12; F5 label and desc; L para 7 | Same PDF, p. 7 | "on January 13, 1994 ... entered the First Partial Consent Decree" | Confirmed | |
| 38 | "The first came in January 1994, over the 72-inch force main that carried untreated wastewater under Biscayne Bay." / "1994 and 1995 first two decrees" | A para 13; F6 labels and desc | Same PDF, p. 7 | "seventy-two (72) inch Force Main that conveyed untreated wastewater from the City of Miami under Biscayne Bay" | Confirmed | |
| 39 | "The second came in September 1995, over sanitary sewer overflows." | A para 13; F6 | Same PDF, p. 7 | "on September 12, 1995 ... Second and Final Partial Consent Decree"; "'Sanitary Sewer Overflows'" | Confirmed | |
| 40 | "completed more than 1,000 milestones under those two decrees" | A para 13 | Same PDF, p. 8 | "Miami-Dade completed over 1,000 milestones" | Confirmed | |
| 41 | "spent about $1.8 billion on its wastewater system from fiscal 1995 through 2011" ("By the county's own account") | A para 13 | Same PDF, p. 8 | "Miami-Dade contends that from fiscal year 1995 to fiscal year 2011 it has spent approximately $1.8 billion" | Confirmed | |
| 42 | "In 2013, the county entered a new federal consent decree with the EPA and the State of Florida, replacing the first two" / "2013 third decree" | A para 14; F6 labels and desc | consent-decree.page ("Consent Decree Background"); PDF p. 10 | Board approval May 21, 2013; lodged June 6, 2013; "replace and supersede in their entirety" both earlier decrees | Confirmed | |
| 43 | "$1.6 billion over fifteen years for 82 capital projects at three treatment plants, 33 pump stations and numerous pipelines" | A para 14; F5, F6, F8 labels and desc; L para 7 | consent-decree-overview.pdf, p. 1 | "82 capital projects at 3 wastewater treatment plants, 33 pump stations, and numerous pipelines"; "approximately $1.6 billion ... over a fifteen (15) year period" | Confirmed | |
| 44 | "A federal court entered it in April 2014." / "entered by a federal court in 2014" | A para 14; L para 7 | consent-decree.page | "On April 9, 2014, the Court issued orders: Granting Motion to Enter Consent Decree" | Confirmed | |
| 45 | "The county's latest posted schedule sets the compliance date for September 2027." / "2027 compliance date, latest schedule" | A para 14; F6 labels, note and desc | program-summary-schedule-april-2022-update.pdf, p. 1, top row | "EPA Compliance Date 27-Sep-27" | Confirmed | The F6 note correctly dates the schedule (April 2022). |
| 46 | "Court-entered deadlines" / "Public status reports" / "Dates. Dollar figures. A judge. Public status reports." | A para 17; F5 labels; L para 8 | consent-decree.page (orders "Requiring Status Reports"; Public Document Repository) | Court order "Requiring Status Reports" | Confirmed | |
| 47 | Ocean Outfall Legislation "required utilities across Southeast Florida to end the normal use of ocean outfalls by the end of 2025" | A para 15; F6 "2025 outfall law"; L para 7 | Fla. Stat. 403.086 (2025), para (d); ocean-outfall-legislation.page, para 1 | "prohibited after December 31, 2025, except as a backup discharge"; county: "eliminate the normal use of the ocean outfall by the end of 2025" | Confirmed | |
| 48 | "install a working reuse system for at least 60 percent of its baseline outfall flow by that same date" / "reuse 60 percent" | A para 15; F8 mobile label and desc; L para 7 | Fla. Stat. 403.086 (2025), para (c)1 | "a minimum of 60 percent of a facility's baseline flow on an annual basis"; deadline "December 31, 2025" | Confirmed | |
| 49 | "24 major projects and more than $2 billion" / "$2B+ · 24 projects" / "$2 billion+" | A para 15; F8 labels and desc; L para 7 | ocean-outfall-legislation.page, para 2 | "24 major construction projects totaling over $2 billion" | Confirmed | |
| 50 | "end outfalls, reuse 60 percent" (F8 phone layout) and desc: "which ends outfall use and requires 60 percent reuse" | F8 | Fla. Stat. 403.086 (2025), para (d) | Discharge is prohibited "except as a backup discharge that is part of a functioning reuse system" | Overstated | Phone label: "end normal outfall use, reuse 60 percent". Desc: "which ends normal outfall use and requires 60 percent reuse". This matches the article's wording. |
| 51 | "So water reuse ... is required by state law in the county hosting the summit." | A para 16 | Fla. Stat. 403.086 (2025), para (c)1 (applies to Miami-Dade County) | "within Miami-Dade County, Broward County, or Palm Beach County by December 31, 2025" | Confirmed | |
| 52 | "Miami-Dade deserves credit for counting both sides." | A para 18; L para 9 | Opinion | n/a | Not checkable | |
| 53 | "The decrees count what has to be fixed, by when, and at what cost. The county's own economic study counts what the bay supports in a year." | A para 18; F5 caption, labels and note; L para 9 | Decree documents; one-pager ("estimated annual economic contribution") | Decree deadlines and costs; "$64B: the estimated annual economic contribution" | Confirmed | |
| 54 | "Those two counts live in different documents" / "no shared page" | A para 19; F5 label; L para 9 | Two separate county documents | Separate decree program and economic study | Confirmed | |
| 55 | "...that's true almost everywhere" / "They rarely share a page, here or anywhere." | A para 19; F5 caption; L para 9 | Generalization | n/a | Not checkable | |
| 56 | "A utility's balance sheet carries its pipes and plants. The bay and the aquifer ... aren't on it." | A para 19 | General accounting practice; not checked against WASD's financial statements | n/a | Not checkable | |
| 57 | Pull quotes ("We regulate the damage..."; "We have to start respecting our natural assets...") | A; L para 10 | Opinion | n/a | Not checkable | |
| 58 | "I worked inside that system. I know the people..." | A para 20; L para 11 | Author's experience | n/a | Not checkable | |
| 59 | "In 1997, between Miami-Dade's second decree and its third, the world adopted the Kyoto Protocol" / "1997 Kyoto adopted" | A para 22; F6, F7, F8 labels; L para 12 | UN Treaty Collection, Kyoto Protocol (XXVII-7-a), header | "Kyoto, 11 December 1997" | Confirmed | |
| 60 | "with binding targets for the industrialized countries that joined" / "binding only for those who join" | A para 22; F8 label and desc | unfccc.int/kyoto_protocol (search excerpt; the site shows a bot check) | Annex B sets "binding emission reduction targets for 37 industrialized countries and economies in transition and the European Union" | Confirmed | |
| 61 | "The United States never ratified it." | A para 22 | UN Treaty Collection, participant table | "United States of America 12 Nov 1998" (signature only, no ratification) | Confirmed | |
| 62 | "Canada announced its withdrawal in 2011." / "2011 Canada gives notice" | A para 22; F6 labels and desc | UN Treaty Collection, footnote on Canada | Notification "15 Dec 2011", effect "15 Dec 2012" | Confirmed | |
| 63 | "Under the Paris Agreement of 2015, each country sets its own target." / "2015 · Paris (Agreement)" / "each country sets its own target" | A para 22; F6, F7, F8 labels and desc | Paris Agreement, Art. 4.2 and closing formula (EUR-Lex, OJ L 282/4, 19.10.2016); UNTC "Paris, 12 December 2015" | "Each Party shall prepare, communicate and maintain successive nationally determined contributions that it intends to achieve." | Confirmed | |
| 64 | "A country can step back from a target." / "Global: optional, and free to leave" / "could be joined, left unratified, walked away from" | A para 22; F6 headers and caption; L para 13 | Paris Agreement, Art. 28.1; UNTC Canada footnote | "that Party may withdraw from this Agreement by giving written notification to the Depositary" | Confirmed | |
| 65 | "A county can't walk away from a court order." | A para 22; L para 13 | Legal characterization (accurate in substance; the decree's modification clause was not checked) | n/a | Not checkable | |
| 66 | "Between nations, it's voluntary. Within a nation, it can be law." | A para 23; L para 13 | The article's own sources: Kyoto (binding for Annex B parties) and the Montreal Protocol | Kyoto "binding emission reduction targets"; Montreal "bound countries" | Overstated | Treaties can bind the countries that join; what is voluntary is joining and staying. Fix: "Between nations, joining is optional and most commitments are voluntary. Within a nation, it can be law." |
| 67 | "Between nations, voluntary. Within a nation, law." (F8 title and the A figure caption at the "mandate" figure) | F8; A caption | Same as #66 | Same | Overstated | "Between nations, mostly voluntary. Within a nation, law." (F9's ring already says "mostly voluntary"; F6's "optional" is fine.) |
| 68 | "And the bill lands locally." / "the deadline and the bill land here" | A para 23; F8 card; L para 13 | Characterization | n/a | Not checkable | |
| 69 | "why is it still getting hotter?" (implies warming continues) | A para 25 | WMO update of 9 Nov 2026, "State of the climate in 2026..." (search excerpt) | "The past four years, 2023-2026, are the four warmest years on record." | Confirmed | |
| 70 | "carbon dioxide in the air averaged about 364 parts per million at Mauna Loa" (1997) / "364 ppm" | A para 26; F7 label and desc; L para 12 | NOAA GML co2_annmean_mlo.txt (file created Nov 19, 2026), row 1997 | 363.88 | Confirmed | |
| 71 | "In 2025 it averaged about 427." / "427 ppm" | A para 26; F7 label and desc; L para 12 | Same file, row 2025 | 427.35 | Confirmed | |
| 72 | "401 ppm" (2015) | F7 label and desc | Same file, row 2015 | 401.01 | Confirmed | |
| 73 | "It has gone up every single year in between." / "has risen every year since Kyoto was adopted" / "kept rising" | A para 26; F7 caption, title and desc | Same file, 1997–2025 | Every year-to-year change is positive (smallest +1.17, 1999→2000) | Confirmed | |
| 74 | The CO2 array: all 29 values, 1997–2025 | F7 (build script, const CO2) | Same file | 29 of 29 match to two decimals; 0 mismatches | Confirmed | |
| 75 | "The 2025 value is preliminary." | F7 note | NOAA file header; NOAA trends page | "the data presented for the last year are subject to change"; "The last year of data are still preliminary" | Confirmed | |
| 76 | "Before the industrial era the level was about 280." | F7 note | NOAA GML FAQ, https://gml.noaa.gov/infodata/faq_cat-3.html | "the 'pre-industrial' amount of CO2 in the atmosphere was about 280 parts per million (ppm)" | Confirmed | |
| 77 | "The vertical axis starts at 350 parts per million" / "runs from 350 to 440" | F7 note and desc | Build script, Y() scale and grid | Y = 350 at the baseline, range 90 (350 to 440); gridlines 350/375/400/425 | Confirmed | |
| 78 | "Yearly average carbon dioxide at Mauna Loa Observatory, NOAA Global Monitoring Laboratory." | F7 note | NOAA file | Annual means for Mauna Loa (MLO) | Confirmed | Note: NOAA says Dec 2022 to July 4, 2023 readings came from Maunakea while Mauna Loa was closed after the eruption. No change needed. |
| 79 | "For 2026, the Global Carbon Project projects a small dip in fossil emissions, about 0.4 percent." | A para 26 | Global Carbon Budget 2026, https://globalcarbonbudget.org/fossil-co2-emissions-decrease-in-2026/ (published 10 Nov 2026), para 1 | "projected to decrease by 0.4% in 2026" | Confirmed | |
| 80 | "the level in the air only stops rising when emissions get close to zero" / "It only stops rising when emissions get close to zero." | A para 26; F7 caption | IPCC AR6 WGI, FAQ 4.2, PDF p. 5 (https://www.ipcc.ch/report/ar6/wg1/downloads/faqs/IPCC_AR6_WGI_FAQ_Chapter_04.pdf) | "concentrations would only begin to decrease when net emissions approach zero" | Confirmed | The linked Global Carbon Budget page does not make this point. For precision: "when net emissions get close to zero", and cite IPCC. |
| 81 | "In 2024, with an El Niño on top of the long-term warming" | A para 27 | WMO press release, 10 Jan 2025, https://wmo.int/media/press-release/wmo-confirms-2024-warmest-year-record-about-155degc-above-pre-industrial-level | "El Niño, which persisted from mid-2023 to May 2024" | Confirmed | |
| 82 | "the world had its hottest year on record: about 1.55 degrees Celsius above pre-industrial levels" | A para 27 | Same release, headline and para 1 | "2024 as warmest year on record at about 1.55°C above pre-industrial level" | Confirmed | Still the record today: WMO's 9 Nov 2026 update puts Jan–Sep 2026 at about 1.47 °C. |
| 83 | "One year above 1.5 doesn't break the Paris goal, which is measured over decades." | A para 27 | Same release, Saulo quote | "does NOT mean that we have failed to meet Paris Agreement long-term temperature goals, which are measured over decades" | Confirmed | |
| 84 | "The trend is what does the damage." / "Every tenth of a degree does." | A paras 27–28 | Opinion, in line with WMO ("every fraction of a degree of warming matters") | n/a | Not checkable | |
| 85 | "Voluntary money doesn't show up for mandatory work. The mandate lands locally..." | A para 28; L para 13 | Opinion | n/a | Not checkable | |
| 86 | "Air. Water. Food. Climate. Those are our natural assets..." / F9 diagram and caption | A para 29; F9 | Concept | n/a | Not checkable | |
| 87 | "we are seriously debating whether artificial intelligence could mean the extinction of the human race" / "We debate whether AI could end the human race" | A para 30; F9 card and desc; L para 12 | https://aistatement.com/ | "Mitigating the risk of extinction from AI should be a global priority..." | Confirmed | |
| 88 | "In 2023, leading AI scientists and executives signed a statement saying that risk 'should be a global priority.'" | A para 30 | aistatement.com (statement text; signatories incl. Hinton, Bengio, Hassabis, Altman, Amodei); released May 30, 2023 per the press coverage it links | "should be a global priority" | Confirmed | The words are exact. The statement's subject is "Mitigating the risk of extinction from AI"; optional: "saying that mitigating that risk 'should be a global priority.'" |
| 89 | "The AI reference is the 2023 Statement on AI Risk from the Center for AI Safety." | F9 note; A link text | aistatement.com (CAIS lists it under "Our Work" as "Statement on AI Risk"; page title "Statement on AI Extinction Risk") | "CAIS is an AI safety non-profit" | Confirmed | |
| 90 | "The Sustainable Development Goals are voluntary." | A para 31 | UN, https://www.un.org/sustainabledevelopment/development-goals/, FAQ "Are the Sustainable Development Goals legally binding?" | "No, the Sustainable Development Goals are not legally binding." | Confirmed | |
| 91 | "The summit outcomes are voluntary." | A para 31 | G20 Research Group analyses (e.g. Rio 2024, Rome 2021) | Describes summit commitments as "politically binding" (not legally binding) | Overstated | "The summit outcomes are not legally binding." |
| 92 | "None of it comes with a mandate. None of it comes with the kind of accountability a county faces in court." | A para 31; F9 "few mandates · rarely a court" | Characterization | n/a | Not checkable | |
| 93 | "In 1987, the Montreal Protocol bound countries to phase out the chemicals that were destroying the ozone layer." | A para 32 | EPA, "Regulatory History of CFCs ... (to 1993)" (archive.epa.gov); 1987 text vs. 1990 London Amendment | 1987: a "50% reduction in ... CFC production and a freeze on halon production"; full phase-out came with the 1990 London Amendment | Overstated | "In 1987, the Montreal Protocol bound countries to cut the chemicals that were destroying the ozone layer, and later amendments made it a full phase-out." |
| 94 | "Nearly 99 percent of them are gone" | A para 32 | WMO with UNEP, 9 Jan 2023, https://wmo.int/media/news/ozone-layer-recovery-track-helping-avoid-global-warming-05degc | "phase out of nearly 99% of banned ozone-depleting substances" | Overstated | Production has been phased out; the chemicals are still in the air and decay over decades. Fix: "Nearly 99 percent of them have been phased out". |
| 95 | "the ozone layer is on track to recover" | A para 32 | Same item | "is on track to recover within four decades" | Confirmed | |
| 96 | "Binding exceptions exist, such as the Montreal Protocol on the ozone layer." | F9 note | Same plus EPA history | Binding control measures since 1987 | Confirmed | |
| 97 | "The water goal, SDG 6, at least comes with targets and indicators." | A para 34 | https://sdgs.un.org/goals/goal6, "Targets and Indicators" | Goal 6 "Ensure availability and sustainable management of water and sanitation for all"; e.g. indicator 6.1.1 | Confirmed | |
| 98 | "Countries report against them in what are called 'Voluntary National Reviews.'" | A para 34 | https://hlpf.un.org/vnrs, paras 1–2 | "These Voluntary National Reviews (VNRs) are presented at the HLPF"; "evidence-based reporting" | Confirmed | The capitalization matches. |
| 99 | "The G20 text has none of that." | A para 34 | G20 text word check (#32) | No targets, indicators or reporting | Confirmed | |
| 100 | Scoreboard lines; "No metric compares to the loss of even one human life"; "The weather didn't wait for a declaration this morning." | A paras 35–36; F10 (all labels, caption, note) | Opinion and concept | n/a | Not checkable | |
| 101 | "There are more than 8 billion of us." | A para 38 | UN, https://www.un.org/en/global-issues/population, "Day of Eight Billion" | "On 15 November 2022, the world's population reached 8 billion people" | Confirmed | |
| 102 | "Governments sign the texts, but none of us is exempt..." | A para 38 | Rhetoric | n/a | Not checkable | |
| 103 | "The leaders decide today whether they can agree on a joint declaration." | A para 39; L para 14 | IBTimes via Yahoo (Dec 14, 2026); SCMP (Dec 14–15); G20 RG summit page (no documents posted yet) | Leaders were expected to announce on Tuesday afternoon whether they had a joint declaration or a chair's statement | Confirmed | Time-sensitive; see section 4. |
| 104 | Takeaway 1: "'Encourage,' 'support' and 'welcome' are not 'shall.'" | A takeaways; F10 step 1 | G20 text, "G20 Voluntary Actions" | Uses "Welcome", "Encourage", "Support"; "shall" appears 0 times | Confirmed | |
| 105 | Takeaways 2–3, the closing question, thesis and summary | A frontmatter and takeaways | Opinion | n/a | Not checkable | |
| 106 | Fig 1 "Nature sets the deadline" / "Voluntary by design" | F1 | Rhetoric | n/a | Not checkable | |
| 107 | "The canals cross them" / "Canals cross every city line" / "cross every line" / desc: "Canals cross every city line on their way to the bay." | F2 caption, labels (both layouts) and desc | No source. Several municipalities are barrier islands or enclaves with no canal crossing (e.g. Key Biscayne, Indian Creek Village). | n/a | Overstated | The caption's "The canals cross them" is fine. Change the labels to "Canals cross city lines" and the desc to "Canals cross city lines on their way to the bay." |
| 108 | "the groundwater moves slowly east under all of them, toward the coast and the bay" / desc "east-southeast" | F2 caption and desc | WASD water-supply-and-treatment.page; USGS HA 730-G ("Ground-Water Flow") | "travels in an east-southeasterly direction at a rate of two feet per day"; "general movement of water in the Biscayne aquifer is seaward" | Confirmed | |
| 109 | "Biscayne Bay, fed by canals and groundwater" | F2 labels | USGS WRI 00-4251 (Langevin 2001), abstract | Groundwater discharge "is about 6 percent of the measured surface-water discharge to Biscayne Bay" | Confirmed | |
| 110 | "Biscayne Aquifer: one water" / "one water under every city" | F2 labels | EPA notice, 44 FR 58797 (Oct 11, 1979) | "The enclosed area includes all of Dade County" | Confirmed | |
| 111 | "Everglades" to the west | F2 label and desc | Economic-metrics page, "About Us" | "bounded by ... the Everglades National Park to the west" | Confirmed | |
| 112 | Fig 2 note: sources for the municipality count, groundwater and sea level | F2 note | As in #21, #108, #18 | | Confirmed | |
| 113 | "The other, adopted in September" | F1 caption | EPA release, Sept 15, 2026 | "Every G20 member assembled in Houston agreed to the Water Reuse Outcome Document" | Confirmed | |
| 114 | Fig 4 note: "A word check of the published initiative text, as posted by the G20 Research Group" | F4 note | G20 RG page | The page carries the text, sourced to EPA | Confirmed | |
| 115 | Fig 6 caption: "While Miami-Dade moved from one court-entered decree to the next, and toward a state reuse deadline..." | F6 caption | As in #37–#45, #47 | | Confirmed | |
| 116 | Fig 8 caption: "The consent decree and the outfall law come from the Clean Water Act and the Florida Legislature, not from any global agreement." / "Clean Water Act — EPA · DOJ · court" | F8 caption, labels and desc | consent-decree-signed.pdf, p. 4 recitals | The US "acting at the request and on behalf of" EPA filed under CWA sections 301 and 402; FDEP joined under Fla. Stat. ch. 403 | Confirmed | |
| 117 | "None of the global agreements sets a deadline for a utility." / "No utility deadline here" | F8 caption, label and desc | Kyoto, Paris, G20 texts | The parties are states; no utility obligations | Confirmed | |
| 118 | "Within the United States — binding, with dates" | F8 label | Decree and statute | | Confirmed | |
| 119 | "Utilities also draw on state and federal loans and grants." | F8 note | General; not checked for WASD | n/a | Not checkable | |
| 120 | "Hardeep Anand, PE · APAS Consulting" | L signature | Credential not checked | n/a | Not checkable | |
| 121 | Second-comment link labels ("2023 Biscayne Bay Economic Study Update"; "Consent Decree"; "Ocean Outfall Legislation Compliance Plan"; "G20 Water Reuse Initiative, Houston, September 15, 2026") | L second comment | The pages' own titles | Titles match | Confirmed | |
| 122 | "Resilience Execution Stool Field Guide" link | L first comment | https://hardeepanand.com/guides/stool/ | Page title "Resilience Execution Stool Field Guide · Hardeep Anand" | Confirmed | |

## 2. Link check (article links, in order, plus LinkedIn)

| Link | Resolves? | Supports the sentence before it? | Verdict |
|---|---|---|---|
| weather.gov/mfl/ | Yes (200) | **No.** The office home page no longer shows the expired 1:13 AM warning. | **Unsupported.** Fix: link the archived warning instead: https://api.weather.gov/products/88e23b7d-f253-4c24-a49f-92370a2831ae (or the Iowa Environmental Mesonet archive of TORMFL 150613). |
| census.gov 2020s-counties-total | Yes | Yes. It hosts Vintage 2025 (CO-EST2025-POP), which gives 2,802,029. | Confirmed |
| miamidade.gov economic-study.page | Yes (browser; bots get 403) | Yes | Confirmed |
| miamidade.gov biscayne-bay/home.page | Yes | Yes ("The environment is the economy...") | Confirmed |
| Compact sea-level page | Yes | Yes | Confirmed |
| miamidade.gov municipalities.page | Yes | Yes | Confirmed |
| miamidade.gov fish-kills.page | Yes | Yes | Confirmed |
| g20.utoronto.ca water reuse text | Yes | Yes | Confirmed |
| miamidade.gov consent-decree.page | Yes | Yes (with its PDFs) | Confirmed |
| flsenate.gov 2025/403.086 | Yes | Yes | Confirmed |
| miamidade.gov ocean-outfall-legislation.page | Yes | Yes | Confirmed |
| unfccc.int/kyoto_protocol | Yes (200), but behind a bot check | Yes, per search excerpts; dates confirmed at the UN Treaty Collection | Confirmed |
| gml.noaa.gov/ccgg/trends/ | Yes | Yes (annual means file linked from it) | Confirmed |
| globalcarbonbudget.org | Yes | Yes for the 0.4 percent. It does not support the next sentence ("only stops rising..."); that one is IPCC. | Confirmed (consider adding an IPCC link) |
| wmo.int 2024 press release | Yes (slow) | Yes | Confirmed |
| aistatement.com | Yes | Yes | Confirmed |
| wmo.int ozone news item | Yes | Yes for "on track to recover". It says "phased out", not "gone" (see #94). | Confirmed |
| sdgs.un.org goal6 | Yes | Yes | Confirmed |
| hlpf.un.org/vnrs | Yes (browser) | Yes | Confirmed |
| un.org population | Yes (browser; bots get 403) | Yes | Confirmed |
| LinkedIn first comment: hardeepanand.com/writing/whats-voluntary-is-voluntary/ | **No (404 today)** | n/a | **Unsupported until the page is live.** It must resolve before the post goes up, as the draft says. |
| LinkedIn first comment: hardeepanand.com/guides/stool/ | Yes | Yes | Confirmed |
| LinkedIn second comment: 3 county links + G20 link | Yes | Yes | Confirmed |

## 3. Quotations, word for word

| Quote | Source wording | Result |
|---|---|---|
| "The G20 stands committed to clean water for all." | Identical | Exact |
| "voluntary, non-prescriptive, and non-normative," | Identical, lowercase | Exact |
| "does not seek to develop international standards, benchmarks, or requirements in our respective domestic regulations." | Identical | Exact |
| "G20 Voluntary Actions" | Heading identical | Exact |
| "Encourage improved conditions for mobilizing finance from all sources." | Source continues "to support investment in quality water reuse infrastructure and technologies;" | Exact words and capitals; shortened at the end (ellipsis optional) |
| "should be a global priority" | "Mitigating the risk of extinction from AI should be a global priority alongside..." | Exact fragment |
| "Voluntary National Reviews" | Identical | Exact |
| "Encourage," "support," "welcome," "shall" | "Encourage" and "Support" open bullets; "Welcome" opens the first bullet; "shall" is absent | Exact |
| F1 and F4 quoted labels (“voluntary”, “non-prescriptive”, “non-normative”, “clean water for all”, “encourage” on finance) | Words exact; F4 lowercases "encourage" as a label | Acceptable |
| "Take shelter now." | WEA template: "Take shelter now." | Exact |

## 4. Consistency and time-sensitive lines

**Consistency (same number everywhere):** $64 billion, 448,000 jobs, $4 billion, 19 percent / 19% / nearly a fifth, $1.6 billion, 82 projects, 33 pump stations, 24 projects, more than $2 billion / $2B+, 60 percent, 34 municipalities, 364 / 401 / 427 ppm, 1:13 AM, and 2011 / 1997 / 2015 / 2027 all match across the article, the figures and LinkedIn. No numeric conflicts.

Three wording variances to tidy:
1. **"End outfalls" in F8** against "end the normal use" everywhere else (#50).
2. **Groundwater direction.** F2's caption says "east" and its description says "east-southeast". Both are fine; "east-southeast" matches the county.
3. **When the third decree came.** F6 places it at "2013", while LinkedIn says "entered by a federal court in 2014". Both are true (signed 2013, entered 2014), but a reader may see a conflict. Optional: make the F6 label "2013–14 third decree".

**Time-sensitive (today is December 15, 2026):**
- **"At 1:13 this morning"** (article para 1, F1 caption, LinkedIn) and **"where the G20 leaders meet for their final day" / "meet today"** are true only if published today. The F1 caption is baked into the figure. Use "At 1:13 AM on December 15" there, and in the article and LinkedIn if they go out after today.
- **The LinkedIn post** cannot go up until the article URL works; it returns 404 now. If that slips past today, change "this morning" and "today" in the post.
- **"The leaders decide today whether they can agree on a joint declaration."** Accurate as of the reporting (announcement expected Tuesday afternoon); no outcome was reported when I checked. Replace once the outcome is out.
- **Tornado watch.** Watch 729 was cancelled early, at 1:58 AM EST, not at 3 AM. The article does not state an end time, so nothing to change. Context, not an error: NWS Miami also warned northern Miami-Dade at 10:41 PM on December 14.
- **"In 2025 it averaged about 427"** uses NOAA's preliminary 2025 value; the F7 note says so.
- **"In 2024 ... hottest year on record"** is still true today (2026 through September is at about 1.47 °C). WMO's final 2026 figure comes in March 2027.
- **"latest posted schedule ... September 2027"** is correct; that schedule is dated April 2022.

## 5. Totals

- Ledger rows: 122. Of these, 21 are Not checkable (author's experience, opinion or metaphor).
- **Checkable claims: 101.** Confirmed: 93. Overstated: 8 (#4, #50, #66, #67, #91, #93, #94, #107). Wrong: 0. Unsupported: 0.
- **Compliance rate: 93 / 101 = 92.1 percent.**
- Counted by script from the ledger table above. One row can cover the same claim in several places (article, figures, LinkedIn).
- Links (separate): 25 checked. 23 resolve and support the sentence before them. One (weather.gov/mfl) no longer shows the warning, and one (the LinkedIn article URL) is not live yet.

## 6. Recheck (December 15, 2026, against the current files)

| # | New wording | Where | Source | Verdict |
|---|---|---|---|---|
| 4 | "Miami-Dade's sewer commitments answer to a federal court." | Article seo_description (line 7) | consent-decree.page: court orders of April 9, 2014 | Confirmed |
| 50 | Phone label "end normal outfall use, reuse 60%"; description "which ends normal outfall use and requires 60 percent reuse" | F8 (build script lines 361, 381) | Fla. Stat. 403.086 (2025), (c)1 and (d) | Confirmed. No "end outfalls" or "ends outfall use" left in the script. "60%" on the label and "60 percent" elsewhere are the same number. |
| 66 | "Between nations, it's mostly voluntary. Within a nation, it can be law." | Article line 76; LinkedIn line 31 | Kyoto and Montreal as binding exceptions | Confirmed |
| 67 | "Between nations, mostly voluntary. Within a nation, law." | F8 title (js line 66; script line 381) and the article's placeholder caption (line 90) | Same | Confirmed |
| 91 | "The summit outcomes are not legally binding." | Article line 96 | G20 Research Group ("politically binding" commitments) | Confirmed |
| 93 | "In 1987, the Montreal Protocol bound countries to cut the chemicals that were destroying the ozone layer, and later amendments made it a full phase-out." | Article line 98 | EPA regulatory history: 1987 = 50% CFC cut and halon freeze; 1990 London Amendment = full phase-out | Confirmed |
| 94 | "Nearly 99 percent of them have been phased out, and the ozone layer is on track to recover." | Article line 98 | WMO with UNEP, 9 Jan 2023: "phase out of nearly 99% of banned ozone-depleting substances"; "on track to recover within four decades" | Confirmed |
| 107 | "cross city lines" (both layouts); description "Canals cross city lines on their way to the bay." | F2 (script lines 166, 178, 189) | n/a (no "every" left) | Confirmed |

**Link items:**
- **Tornado sentence** now links https://api.weather.gov/products/88e23b7d-f253-4c24-a49f-92370a2831ae. It returns 200, and its productText is the 1:13 AM EST warning for southern Broward (rotation over Hollywood, moving northeast). **Confirmed.** Readers clicking it will see raw JSON rather than a formatted page; the content is correct.
- **"Only stops rising"** now reads "net emissions" (article line 82; F7 caption, js line 59) and links the IPCC AR6 WGI FAQ Chapter 4 PDF. It returns 200, and FAQ 4.2 says "concentrations would only begin to decrease when net emissions approach zero". **Confirmed.**
- **LinkedIn first-comment article URL** is unchanged and returns 404 until the article is published. The owner's decision is noted. This is a link-readiness item, not a claim, so it is outside the 101.

**Other changes, rechecked:**
- **F1 caption** now reads "At 1:13 AM on December 15, one notice told people to take shelter now." Confirmed, and no longer tied to the publication date.
- **LinkedIn:** "The third, signed in 2013 and entered by a federal court in 2014" is Confirmed (Board approval May 21, 2013; lodged with signatures June 6, 2013; entered April 9, 2014). This also clears the 2013/2014 wording variance with F6.

**Still time-sensitive (unchanged, true only if published December 15):**
- "At 1:13 this morning" and "meet for their final day" (article line 14).
- "this morning" and "meet today" (LinkedIn line 11).
- "The leaders decide today..." (article line 116; LinkedIn line 33).

**New totals:**
- Checkable claims: 101. Confirmed: 101. Overstated: 0. Wrong: 0. Unsupported: 0.
- Compliance rate: 101 / 101 = 100 percent.
- Not checkable: 21 (unchanged).
