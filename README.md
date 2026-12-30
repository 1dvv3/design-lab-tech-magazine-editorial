# Slow Circuit: tech magazine editorial

A fictional tech magazine, issue 14, "The Keeping Issue". Six complete
articles (610 to 710 words each) about repair, maintenance, boring software,
data centres, type, group chats, and AI. Built as one of ten design-lab
sites. All people, articles, and issues are invented for this site.

## What is here

- `index.html`: home. Giant serif masthead, then six sticky stacking
  chapters (one per article), filterable contents, newsletter signup.
- `articles/`: six full article pages with reading progress bar, drop cap,
  pull quote, in-article contents, byline, and next-article footer.
- `archive.html`: issue archive (No. 9 to 14) plus the filterable article
  index (topic, author, length, with live count and empty state).
- `authors.html` and `authors/`: four author pages with bios and their
  articles in this issue.
- `specimen.html`: typography scale showcase, every role at size, glyph set.
- `feed.xml`: static RSS 2.0 feed, linked from every page head.
- `og/`: generated 1200x630 SVG Open Graph cards, one per article plus the
  issue card. `assets/covers/`: geometric cover art per article, drawn in
  code. `404.html`, `DESIGN.md` (tokens and rules).

## Variants (theme switcher in the header, persisted)

1. Modern editorial (default): Newsreader serif, forest green accent, paper.
2. Swiss editorial: Archivo, paper and ink, red rules only, radius 0.
3. Brutalist: Archivo Black uppercase, Space Mono, pure black/white, safety
   orange, 3px borders, hard offset shadows, instant hovers.
4. Y2K: chrome wordmark, bubble pink and baby blue fields, Verdana, pill
   radius, gloss. Properly tacky on purpose.
5. Terminal: phosphor green on near black, IBM Plex Mono everywhere,
   blinking cursor after the masthead.

## Techniques borrowed (playbook)

- Signature: springs/sobha serif sticky chapters. Giant serif display
  right-aligned against left captions, sticky full-height chapter stack,
  italic accent line, leading-trim (`text-box` with fallback), chapter
  index menu with numbered rows (ai-in-banking pattern).
- Theme tokens remapped per skin and per chapter (`--t-*` style discipline),
  one accent with a written job, alpha hairlines.
- Reading progress hairline, drop caps, pull quotes, 68ch measure, tabular
  folios (editorial variant guidance).
- Motion: house and expo easings, transform/opacity only, reveal on scroll
  under a JS-live class with a failsafe, full reduced-motion alternative
  (chapters unstick, no spatial movement).

## How to run

No build step. Open `index.html` directly (file:// works, all paths are
relative), or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000/
```

## Dependencies

Google Fonts only (Newsreader, Archivo, Archivo Black, IBM Plex Mono,
Space Mono), pinned weights, `display=swap`. No JavaScript libraries: the
switcher, index menu, filters, form validation, progress bar, and reveals
are vanilla JS in `js/main.js`. The site stays readable if fonts fail.
