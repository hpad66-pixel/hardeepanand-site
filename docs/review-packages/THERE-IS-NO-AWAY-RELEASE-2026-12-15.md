# There Is No Away: release record

## Identity

- Title: There Is No Away
- Manuscript: `content/substack/2026/2026-09-08-there-is-no-away.md`
- Manuscript SHA-256 at release: `e69b63025b9d1cc644371df192b390f9f3f60e560c00bd22a072ff2f95baf415`
- Public address: `/writing/there-is-no-away/`
- Date shown on the page: 2026-09-08, the date on the file. The article first went live on 2026-12-15.
- Review date: 2026-12-15

## Release decision

Hardeep typed "Publish" on 2026-12-15 for both September drafts. This article was held that afternoon, because its independent fact check found sources that had changed after 2026-09-08. The four corrections were then shown to him as a before and after table, with a link to a private preview copy of the corrected article, and he was asked: "Should I publish There Is No Away on hardeepanand.com with these four corrections, or do you want any of the wording changed first?" He typed "Yes" on 2026-12-15.

The readiness ledger of 2026-09-22 (`DRAFT-ARTICLES-QHUC-2026-09-22.md`) asked for a fresh review of the exact revision and his release decision before publication. The fact check is in `THERE-IS-NO-AWAY-FACTCHECK-2026-12-15.md`. This record is the release decision for the corrected revision.

## What changed since the 2026-09-22 ledger

- The two generated watercolour scenes were replaced with drawings in the site's own hand, and the article gained an opening drawing (pull request 19, 2026-12-15). The author's captions are unchanged.
- Three date ranges lost their en dashes: "2025 to 2026", "pages 8 to 9", "1990 to 2020" (pull request 20).
- Four fact-check corrections, in wording proposed by the assistant and approved by the author on 2026-12-15. The before and after text is in the last section of the fact-check record.
  1. The $3.16 billion is now "a projected construction cost", attributed to the mayor.
  2. The status note is dated 2026-12-15 and adds that the Board had not selected a site for a replacement when the mayor wrote to it on 2026-10-16, with a link to the county record.
  3. The Fig. 01 note now says EPA's estimate "covers seven materials and does not include excavated soil".
  4. The food figures follow ReFED's pages as they read now: 60 million tons "in 2025"; the $325 billion is labelled as the 2026 report's figure for 2024; and one sentence says ReFED revised its model in December 2026, with a link to its note.
- Front matter: `status` changed from DRAFT to PUBLISHED.
- Reading-room card: topic "Water & systems", and the take-away line "Start with one material stream and one decision you can change.", which is a sentence from the article.
- Quote gallery: share cards, phone wallpapers and scan codes for the article's two pull quotes. Newer quotes were renumbered, because the gallery numbers from the oldest up.

## Left out on purpose

- The county's lawsuit of 2026-09-28 against the plant's former operator, and the Board resolution on closing the old plant that the mayor vetoed on 2026-10-16. Both are outside the article's argument. They are listed in the fact-check record.
- The reviewer's three mild fairness points. None is an error. They are listed in the fact-check record for the author.

## Checks run on this revision

- `npm run build`: 35 pages.
- `npm test`: 173 tests, 171 pass, 0 fail, 2 skipped.
- `npm run verify`: 35 rendered pages, internal links and assets, 10 feed entries, sitemap exclusions.
- Voice check (`hardeep-soul/scripts/qc_check.py`): PASS on the manuscript. No em or en dashes. No "Monday".
- Browser check on the branch preview copy, at 1920, 1440, 1280, 1024, 860, 768, 430, 390 and 320 wide: no sideways scroll, opening drawing present, two live drawings, pull quotes and takeaways present, no draft ribbon.
- All six corrected phrases are on the built page, and none of the old wording is left.
- The two new source links, and ReFED's overview page, answer.
- Reading room, feed and sitemap list the article. The home page lead is unchanged.
- Quote gallery: both new lines are on the page, each with its card, wallpaper and scan code.

## Not done

- Not checked on a physical phone. Phone widths were checked in an emulated browser.
- Four sources could not be opened directly by the reviewer and rest on other confirmation: the county's 2026-07-31 announcement page, the mayor's memo of 2026-07-13, the Doral legislative record, and whether the Board has adopted the Zero Waste Master Plan. Details are in the fact-check record.
- The outcome of the Doral agreement due 2026-12-26 is not known. The status note will need another look after that date.
- No email, LinkedIn post or other announcement was made for this article.
