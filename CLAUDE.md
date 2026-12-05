# Notes for Claude

## Always update the footer date

Whenever you change anything visitors can see on the website (any page,
stylesheet, script, image, font or document), update the footer's
"Updated <Month Year>" to the current month in the same change:

1. Set `SITE_UPDATED` at the top of `site.js`, e.g. `'December 2026'`.
2. Set the matching no-JS fallback in every page's footer:
   `<span class="footer-updated">Updated December 2026</span>`
   (`index.html`, `research.html`, `conferences.html`, `teaching.html`,
   `curriculum_vitae.html`, `404.html`).

`scripts/validate_site.py` fails if the pages and `site.js` disagree, and
the `updated-date` CI job (`scripts/check_updated_date.py`) fails any pull
request that changes the site without moving the date to the current month.
Changes only to `scripts/`, `.github/`, `README.md` or this file don't need
a new date.

## Other site conventions

See `README.md`: shared behaviour lives in `site.js`, all styling in
`styles.css` (alternative designs in `styles-exhibition.css`,
`styles-sidebar.css`, `styles-notebook.css` and `styles-classic.css`), and `python3 scripts/validate_site.py` must pass.
