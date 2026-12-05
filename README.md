# danielmartinezfelip.github.io

Personal academic website — served by GitHub Pages from `main` at
<https://danielmartinezfelip.github.io>.

Plain HTML, CSS and JavaScript. No build step, no framework, no package
manager: what is in the repository is what is served.

## Layout

The site is **one page**: `index.html` holds About, Research,
Conferences & Seminars and Teaching. A contents rail on the left keeps the
photo, name, CV button and links in view and highlights the section being
read; on phones it becomes a sticky strip of section names.

| Path | Purpose |
|---|---|
| `index.html` | The whole site: about, research (publications, under review, work in progress, thesis), talks timeline + map, teaching |
| `research.html`, `conferences.html`, `teaching.html` | Tiny redirects to the matching section of `index.html`, so old links and bookmarks still work |
| `curriculum_vitae.html` | CV (embedded PDF); the CV button opens the same PDF as a pop-up |
| `404.html` | Not-found page |
| `styles.css` | All styling ("One page" layout: Newsreader + IBM Plex Sans), including dark mode and print |
| `styles-manpage.css`, `styles-exhibition.css`, `styles-sidebar.css`, `styles-notebook.css`, `styles-classic.css` | Earlier designs, written for the previous multi-page layout |
| `site.js` | All shared behaviour (see below) |
| `fonts/` | Self-hosted Newsreader and IBM Plex Sans (live), plus the fonts of the earlier designs |
| `vendor/leaflet/` | Self-hosted Leaflet 1.9.4 for the conference map |
| `scripts/` | Validation scripts run by CI |
| `og-card.jpg` | 1200×630 social preview card |

### Shared code lives in `site.js`

Theme toggle, the document modal (CV and thesis summary), abstract toggles,
BibTeX cite buttons, the scroll-to-top button, the contents-rail highlight,
the mobile menu (CV and 404 pages), and the footer date are all defined once in `site.js` and apply to every page that
loads it. Don't copy them back into individual pages.

The footer's "last updated" text comes from a single `SITE_UPDATED` constant
at the top of `site.js`. The text in each page's footer is only a fallback
for visitors with JavaScript disabled — if you change one, change both, or
CI will flag the mismatch.

**Every change to the site must update this date to the current month.**
A pull request that changes any page, stylesheet, script, image or font
fails the `updated-date` check until `SITE_UPDATED` and the footer
fallbacks say the current month.

## Layout and designs

All styling lives in one file, `styles.css`; no page has its own `<style>`
block.

The previous **multi-page layout** (separate Home, Research, Conferences
and Teaching pages) is saved in the git history: it is commit `4c4f2ad`, the
last version before the one-page layout. To bring it back, restore those
files from that commit:

```bash
git checkout 4c4f2ad -- index.html research.html conferences.html teaching.html \
    curriculum_vitae.html 404.html styles.css site.js sitemap.xml scripts/validate_site.py
```

The earlier designs below were written for that multi-page layout. To use
one, restore the multi-page layout first, then swap the design into
`styles.css` (for example `git mv styles.css styles-onepage.css` and
`git mv styles-sidebar.css styles.css`).

| File | Design |
|---|---|
| `styles.css` | **One page** (live): contents rail, Newsreader + IBM Plex Sans |
| `styles-manpage.css` | Man Page: the site set as a Unix manual page, IBM Plex Mono |
| `styles-exhibition.css` | Exhibition: gallery wall, framed photo and map, papers as museum labels |
| `styles-sidebar.css` | Sidebar Profile: green sidebar with photo, menu and contacts |
| `styles-notebook.css` | Lab Notebook: graph paper, ruled sheets, IBM Plex |
| `styles-classic.css` | The original design: white cards, Inter |

## Running locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Checks

```bash
python3 scripts/validate_site.py   # structure, links, metadata — stdlib only
python3 scripts/check_links.py     # external links — needs network
```

`validate_site.py` runs on every pull request and must pass. It checks HTML
tag balance and duplicate ids, that internal links and in-page anchors
resolve (including links to sections such as `index.html#research`),
canonical URLs, JSON-LD parses, the sitemap matches the real pages, the old
page addresses still redirect to existing sections,
that no CDN dependency has crept back in, that the footer fallback date
agrees with `site.js`, and that the declared `og:image` dimensions match the
actual image file.

`check_updated_date.py` runs on pull requests: if the PR changes the
website, the footer date must be the current month.

`check_links.py` runs too, but is advisory only — journals, DOI resolvers and
university repositories go down or block CI runners, and that should not
block a merge.

## Adding a publication

Edit the Research section of `index.html`. Each entry is a `.paper-entry`
block inside the right sub-section (`#publications`, `#under-review`,
`#work-in-progress`, `#phd-thesis`); copy an existing one. The `Cite` button
reads its BibTeX from the button's `data-bib` attribute. The `badge-jmp`
badge marks the job market paper.

## Custom domain

The site currently uses the default `danielmartinezfelip.github.io`. A domain
you own is worth having for an academic site — it survives changing
institutions, and papers citing your URL keep working if you ever move off
GitHub Pages.

To switch, once you have registered a domain:

1. At your DNS provider, create four `A` records for the apex domain pointing
   at GitHub Pages: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
   `185.199.111.153`. Add a `CNAME` record for `www` pointing at
   `danielmartinezfelip.github.io`.
2. In the repository, go to **Settings → Pages → Custom domain**, enter the
   domain and save. GitHub commits a `CNAME` file for you.
3. Wait for the DNS check to pass, then tick **Enforce HTTPS**.
4. Update the absolute URLs in the repo to the new domain: `og:url`,
   `og:image`, `twitter:image`, `rel="canonical"`, `sitemap.xml`,
   `robots.txt`, the `SITE` constant in `scripts/validate_site.py`, and the
   JSON-LD `url` fields. `scripts/validate_site.py` will fail until these
   agree, which is the point.

Do not add a `CNAME` file before the DNS records resolve — GitHub Pages will
start serving the site at a domain that does not work yet, and
`danielmartinezfelip.github.io` will redirect to it.
