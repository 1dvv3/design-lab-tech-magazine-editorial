---
name: Slow Circuit
description: A fictional independent literary quarterly. Issue 14 as an unbound printed quarterly — cover, contents spread, six plates at different scales, quiet article pages with folios and sidenotes.
colors:
  paper: "#FAF8F2"
  paper-dim: "#F1EEE2"
  ink: "#1B201C"
  muted: "#4E564F"
  forest: "#1A4430"
  forest-deep: "#10291D"
  on-forest: "#F4F1E6"
typography:
  serif: "Newsreader (opsz auto, 400/500 + italic 400) — masthead, headlines, deks, body, captions"
  apparatus: "Archivo 500/700 — nav, buttons, form controls, filters only"
  mono: "IBM Plex Mono 400/500 — folios, page numbers, dates, reading times only"
---

# Slow Circuit — design rules (v2)

One style: independent literary quarterly. No switcher, no alternate skins.

## The format
Cover (masthead + cover lines) → contents spread p. 2 → six sticky plates
at different scales (lead / plain / dark / specimen / offset / centred) →
back issues, one bound-in subscription card, colophon. Archive keeps back
issues spine-out plus the only filter apparatus.

Pagination is coherent and load-bearing: contents p. 2, Machines p. 4,
Boring Software p. 16, Night Shift p. 22, Typefaces p. 32, Group Chats
p. 40, Model p. 48, contributors/colophon p. 54.

## Rules
- Headlines roman, never bold, never an italic accent word.
- No eyebrow labels, tags or chips. Small caps is the section furniture.
- Spot forest ink's job: cover field, folios, rules that matter, drop cap,
  endmark, links, focus ring. Never card fills or alternating fields.
  One dark plate only (Night Shift earns it).
- Mono means a number or a date. Archivo means something is operable.
- Article pages: 19px Newsreader, 64ch measure, sidenotes in the margin
  (inline under 760px), one pull quote from the body (never the dek),
  endmark, author note, next article as a contents line.
- Subscription card appears once, at the back of the issue. Never on
  article or author pages.
- Plates are generated editorial art in `assets/plates/`, wired into
  `data-plate-slot` figures with captions and credit lines.
- Motion is reading motion: sticky plates, folio progress, contents
  overlay, headline view transitions. Reduced-motion and no-JS are
  complete states, not degraded ones.
