---
name: Slow Circuit
description: A fictional tech magazine. Giant serif display, sticky stacking chapters, one accent with a written job. Five skins remap the same tokens.
colors:
  canvas: "#f4f1ea"
  surface: "#ede8dc"
  ink: "#1c2420"
  ink-muted: "#4c554e"
  primary: "#1a4430"
  on-primary: "#f4f1ea"
  chapter-forest: "#14291f"
  chapter-beige: "#e9dfc9"
  chapter-deep-blue: "#0e1c24"
typography:
  display: {fontFamily: "Newsreader", fontSize: "clamp(3.4rem,13.5vw,12.5rem)", fontWeight: 400, lineHeight: 0.92, letterSpacing: "-0.02em"}
  chapter: {fontFamily: "Newsreader", fontSize: "clamp(2.6rem,7.5vw,6.8rem)", fontWeight: 400, lineHeight: 0.98}
  body: {fontFamily: "Newsreader", fontSize: "1.22rem", fontWeight: 400, lineHeight: 1.72}
  label: {fontFamily: "Archivo", fontSize: "0.78rem", fontWeight: 500, letterSpacing: "0.14em"}
  folio: {fontFamily: "IBM Plex Mono", fontSize: "0.85rem"}
rounded: {default: "4px", brutalist-swiss-terminal: "0", y2k: "28px"}
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96]
type-ratio: 1.414
components:
  button-primary: {background: "{colors.primary}", color: "{colors.on-primary}"}
  chapter: {background: "{colors.chapter-forest}", color: "#e8e2d2"}
---

# Slow Circuit design system

## Overview
Read mode first (playbook section 7, Editorial), with a Persuade home page.
The signature move is the springs/sobha editorial stack: sticky full-height
chapters, giant serif display right-aligned against left captions, an italic
script-feel accent line, leading-trim optical alignment, and a numbered
chapter index menu. One idea per screen, everything else quiet.

## Colors
Forest green `{colors.primary}` is the single accent in the default skin. Its
job: links in folios, drop caps, pull-quote rules, focus rings, the primary
button, and one italic word per headline. It is never a card fill or body
text. Chapter fields (forest, beige, deep blue, paper) carry the colour;
chrome stays hairlines and two neutrals. Each skin remaps the same semantic
tokens: Swiss (paper, ink, red rules only), brutalist (pure black/white,
safety orange, 3px borders, hard shadows), Y2K (chrome, bubble pink, baby
blue, lime fields, pill radius, gloss), terminal (phosphor green on near
black, mono everywhere). Tacky skins are deliberately tacky; contrast and
reduced-motion rules still hold in all five.

## Typography
Ratio 1.414 (editorial). Newsreader 400 is the display signature: huge and
light, never bumped to bold in the default skin. Archivo carries labels and
UI, IBM Plex Mono carries folios, dates, and reading times with tabular
numerals. Article body is 1.22rem/1.72 on a 68ch measure. Leading-trim uses
`text-box: trim-both cap alphabetic` with a table pseudo-element fallback
(-0.14em / -0.10em) so display type aligns optically to hairlines.
The specimen page shows every role at size, including ambiguous glyphs.

## Layout
Content max 1408px, gutter clamp(1.25rem, 4vw, 3.5rem). Whitespace
philosophy: rules and colour fields separate, not cards. Home chapters are
`position: sticky; top: 0; min-height: 100svh` on viewports 760px and up,
each opaque with its own theme, so the next chapter slides over the last.
Below 760px, and under reduced motion, chapters are normal flow.

## Elevation and depth
Hairlines and surface steps only. No shadows in default, Swiss, or terminal
skins. Brutalist uses hard offset shadows as genre; Y2K uses soft coloured
shadow as genre. Elevation is declared once per skin.

## Shapes
Radius 4px default, 0 in Swiss/brutalist/terminal, 28px pills in Y2K. One
geometry per skin, switched by token, never mixed.

## Components
Header with wordmark, five nav links, skin switcher (persisted to
localStorage, applied pre-paint), and an Index button opening the numbered
chapter menu (Escape closes, focus returns). Contents rows are hairline
index rows with mono numbers, never icon cards. Filters are three labelled
selects plus reset, a live count, and a designed empty state. Newsletter
form validates inline with an error at the source and a success state in
place; it is a labelled front-end demo. Article pages carry a reading
progress hairline (scaleX, transform only), drop cap, pull quote, and an
in-article contents box.

## Do's and Don'ts
Do: enlarge type, slow motion down, write the token, check contrast.
Do: keep one accent job per skin and one dominant element per screen.
Don't: icon-plus-heading card grids, stat strips, gradient text (Y2K chrome
excepted), glow, glass decoration, kickers above headings, emoji icons,
banned hype words, em dashes, or hard-coded colour in components.
Don't: trap tall content in sticky chapters; chapters hold one idea each.

## Responsive behavior
Tested by construction at 320/390/768/1024/1440: single column below 760px,
chapter titles left-align on mobile, contents rows drop the meta column into
the flow, controls are at least 44px, body text never below 16px, and
`overflow-x: clip` is a belt over fixed causes (no 100vw type, clamp floors
everywhere). Hover effects are gated behind hover-capable pointers.

## Known gaps
OG cards are committed SVG (1200x630 per article and issue); some social
scrapers prefer PNG, so a PNG export step would be the first upgrade.
Newsletter has no backend by design. Past issues are listed, not archived in
full; only issue 14 articles are complete on the site.
