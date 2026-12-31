# Slow Circuit: tech magazine editorial

A fictional quarterly, No. 14, "The Keeping Issue" (Winter 2026). Six
complete articles (610 to 710 words each) about repair, maintenance, boring
software, data centres, type, group chats, and AI. Built as one of ten
design-lab sites. All people, articles, and issues are invented for this site.

## V3: the physical quarterly

Cover fits one screen with a Fraunces poster masthead and ranked cover
lines; contents use leader dots with a margin pull line and portrait
contributors; plates catch flush under the running head with spring
settle and edge shadow; portraits, cut-outs, bleed art and per-page OG
PNGs replace boxed placeholders; the archive shelf pulls out and the
duplicated issue rows are gone. V2 state is preserved in the `v2` tag.

## V2: one style, committed

Independent literary quarterly. The home page is the issue, front to back:
a forest cover with masthead and cover lines, a contents spread (p. 2) with
coherent pagination, six article openers set as sticky plates at deliberately
different scales (lead, plain, one dark plate, specimen, offset, centred),
then back issues, one bound-in subscription card, and the colophon.

- `index.html`: cover, contents, plates, back of issue.
- `articles/`: six article pages. Running head with folio, drop cap,
  small-caps section heads, margin sidenotes (inline on narrow screens),
  one pull quote from the body, endmark, author note, next-article line.
- `archive.html`: back issues spine-out on a shelf (No. 9 to 14), issue
  rows, and the site's only filter apparatus over the article index.
- `authors.html` and `authors/`: contributors as a contents-style list and
  byline archives. No avatars, no cards.
- The old specimen page is deleted; type credit lives in the colophon.
- `feed.xml`: static RSS 2.0 feed, linked from every page head.
- `assets/plates/`: generated editorial plates, one per article plus the
  cover, wired into `data-plate-slot` figures.
- `og/`: Open Graph cards. `404.html`, `DESIGN.md` (tokens and rules).

Pagination: contents p. 2, Machines p. 4, Boring Software p. 16, Night
Shift p. 22, Typefaces p. 32, Group Chats p. 40, Model p. 48,
contributors/colophon p. 54.

## Type and colour

Newsreader (optical sizing on) does almost everything; Archivo is apparatus
only (nav, forms, filters); IBM Plex Mono is numbers and dates only. Paper
`#FAF8F2`, ink `#1B201C`, one forest spot ink `#1A4430` for cover field,
folios, rules that matter, drop cap, endmark and links. No variant switcher,
no alternate skins, no eyebrow labels, no italic accent words in headlines.

## How to run

No build step. Open `index.html` directly (file:// works, all paths are
relative), or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000/
```

## Dependencies

Google Fonts only (Fraunces, Newsreader, Archivo, IBM Plex Mono), pinned weights,
`display=swap`. No JavaScript libraries. Content is complete without JS;
`css/mechanics.css` (linked after `style.css`) and `js/main.js` add the contents overlay, plate stack behaviour, folio
progress, archive filters and subscription-form validation.
