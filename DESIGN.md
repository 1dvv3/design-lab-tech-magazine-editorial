---
name: Slow Circuit
description: A fictional independent literary quarterly. Issue 14 as an unbound printed quarterly — one-screen cover, leader-dot contents spread, six sticky plates at poster scale, quiet article pages with folios and sidenotes.
colors:
  paper: "#FAF8F2"
  paper-dim: "#F1EEE2"
  ink: "#1B201C"
  muted: "#4E564F"
  forest: "#1A4430"
  forest-deep: "#10291D"
  on-forest: "#F4F1E6"
typography:
  display: "Fraunces variable (opsz 9–144, wght 300–900, SOFT, WONK) — masthead, plate/article headlines, drop caps, pull quotes, specimen, spine titles"
  serif: "Newsreader (opsz auto, 400–700 + italic) — deks, body, captions, contents"
  apparatus: "Archivo 500/700 — nav, buttons, form controls only"
  mono: "IBM Plex Mono 400/500 — folios, page numbers, dates, reading times only"
---

# Slow Circuit — design rules (v3)

One style: independent literary quarterly. Evolved, not re-skinned.
No switcher, no alternate skins.

## The format
One-screen cover (poster masthead ~92% of wrap, ranked cover lines, bleed
art) → contents spread p. 2 (leader dots, margin pull line, portrait
contributors) → six sticky plates at different scales (lead / plain /
dark / specimen / offset / centred) catching flush under the running
head (`--head-h`) → back issues + one bound-in subscription card +
three-column colophon. Archive: full-wrap spine shelf that pulls out,
then the one filter index (no duplicated issue rows).

Pagination is coherent and load-bearing: contents p. 2, Machines p. 4,
Boring Software p. 16, Night Shift p. 22, Typefaces p. 32, Group Chats
p. 40, Model p. 48, contributors/colophon p. 54.

## Rules
- Fraunces carries display at poster scale (masthead to ~12.8rem, lead
  plate headline to 7rem); weight contrast lives inside one family.
  Headlines fully visible, balanced, never clipped for effect.
- No eyebrow labels, tags or chips. Small caps is rationed furniture
  (section heads, credits, colophon heads); beats are italic.
- Spot forest ink's job: cover field, folios, rules that matter, drop
  cap, endmark, links, focus ring. One dark plate only.
- Mono means a number or a date. Archivo means something is operable.
- Chrome is discreet: one Contents trigger (no duplicate), running head
  inverts over dark surfaces and shrinks on scroll, issue folio advances.
- Article pages: drop cap + small-caps first line, anchor sidenotes with
  a forest tick, pull quote breaks the measure into the margin, roman
  section numerals in the margin, author portrait + signature, next
  article as a leader-dot contents row, end folio line.
- Imagery: generated risograph plates bleed or float as cut-outs; no
  double frames; portraits for all four contributors; mini covers on
  spines/back-issue rows. OG cards are per-page PNGs.
- Motion is page physics: spring settle, soft edge shadow, catch
  overshoot, lagged variable-type response. Reduced-motion and no-JS
  are complete states, not degraded ones.
