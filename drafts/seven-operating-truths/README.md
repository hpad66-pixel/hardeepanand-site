# UNPUBLISHED DRAFT. Do not promote to live.

This folder sits outside public/ on purpose. Anything under public/ is copied to the site as it is, so a draft there goes live on any merge, whatever its status says.

Interactive FIELD NOTES package for Hardeep Anand / The Systems Lens.

- `index.html` — full graphics-forward essay with inlined FIG. 00–08
- `figures/` — self-contained interactive HTML (Replay diagram ↻)
- Content collection entry: `content/substack/2026/2026-10-02-seven-operating-truths.md` with `status: DRAFT`

Production gate (`src/lib/content.js`): only `status: PUBLISHED` ships on the live site.
Pushing this branch builds a Cloudflare preview. It does not change the live site. Do not run `npm run deploy` until approved.
