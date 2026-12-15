# The Civic Curriculum We Never Had: release record

## Identity

- Title: The Civic Curriculum We Never Had
- Manuscript: `content/substack/2026/2026-09-08-civic-curriculum.md`
- Manuscript SHA-256 at release: `cb5d639ff8ffd93d8aabdb4ee842c2e811c7611ed5474c942fa77156cbf73223`
- Public address: `/writing/civic-curriculum/`
- Date shown on the page: 2026-09-08, the date on the file. The article first went live on 2026-12-15.
- Review date: 2026-12-15

## Release decision

Hardeep typed "Publish" on 2026-12-15, after being told that both September drafts were visible only in the local preview until they were published. The readiness ledger of 2026-09-22 (`DRAFT-ARTICLES-QHUC-2026-09-22.md`) asked for a fresh review of the exact revision and his release decision before publication. This record is that review for this article.

The companion draft, There Is No Away, was not released with it. Its fact check found sources that changed after 2026-09-08. See `THERE-IS-NO-AWAY-FACTCHECK-2026-12-15.md`.

## What changed since the 2026-09-22 ledger

- The two generated watercolour scenes were replaced with drawings in the site's own hand, and the article gained an opening drawing (pull request 19, 2026-12-15). The author's captions are unchanged.
- Front matter: `status` changed from DRAFT to PUBLISHED. No other word of the manuscript changed.
- Reading-room card: topic "Water & systems", and the take-away line "Trace one service you depend on. Start with your water.", which is the wording of the article's first takeaway.
- Quote gallery: share cards, phone wallpapers and scan codes for the article's two pull quotes. Three newer quotes were renumbered, because the gallery numbers from the oldest up.

## Claim check

The article is an argument and a proposed curriculum. It cites no outside figures, organisations or events. The checkable statements are about the author's own earlier work and career.

| Statement | Result | Checked against |
|---|---|---|
| "I spent much of my career inside water infrastructure." | Confirmed | About page: three decades inside water infrastructure |
| Fifty Steps Back said that reliable systems earn our inattention | Confirmed | The published essay names "the strange reward reliable systems earn: our inattention" and "I turn on the tap and forget about it like everyone else" |
| Your Capital Plan Needs a Glucose Monitor asked whether an investment improved the system | Confirmed | The published essay asks "did the system get healthier, and can you show me the curve?" |
| Fig. 01 and Fig. 02 | No claim to check | Each carries its own note: a simplified teaching model, and a proposed workflow that is not a claim about any community |

Both internal links resolve on the built site.

## Checks run on this revision

- `npm run build`: 34 pages.
- `npm test`: 173 tests, 171 pass, 0 fail, 2 skipped.
- `npm run verify`: 34 rendered pages, internal links and assets, 9 feed entries, sitemap exclusions.
- Voice check (`hardeep-soul/scripts/qc_check.py`): PASS on the manuscript and on the drawing text. No em or en dashes. No "Monday".
- Browser check on the branch preview copy, at 1920, 1440, 1280, 1024, 860, 768, 430, 390 and 320 wide: no sideways scroll, opening drawing present, two live drawings, two figures, two pull quotes, five takeaways, no draft ribbon.
- Dark colours were checked on the drawings in the local preview before pull request 19. Reduced motion was not rechecked for this article.
- Reading room, feed and sitemap list the article. The home page lead is unchanged.
- Quote gallery: both new lines are on the page, each with its card, wallpaper and scan code.

## Not done

- Not checked on a physical phone. Phone widths were checked in an emulated browser.
- The older step-box figures (Fig. 01 and Fig. 02) were left as the author's draft had them. They were not redrawn to the animated standard of the later essays.
- During a burst of rapid page loads from one machine, the visit counter answered four requests with an error. Single page loads recorded normally on the preview copy and on the live site. This was not caused by this change and was not investigated further.
- No email, LinkedIn post or other announcement was made for this article.
