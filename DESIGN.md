# Slow Circuit — design rules (v4, No. 14)

An edited issue, not a landing page in a costume. Diagnosis and plan:
`~/workspace/design-lab/v4-plans/magazine-diagnosis.md`.

## Structure
- Home is front matter + contents, once. No cover lines, no contents overlay,
  no article-preview plates, no subscribe/back-issues sections on home.
- Departments of unlike forms: From the editors (signed, takes a side),
  Letters (with corrections), The Index (numbers with sources), Features
  (unequal lengths), Annotation (a document deciphered in the margin),
  Specimen (type tool inside the piece), Mentions (~80-word reviews),
  Polemic (short on purpose), Contributors & colophon (staff masthead, prose
  notes, no portraits).
- Article pages: department, headline, byline (name only), text. A standfirst
  only where it adds information. Drop cap on the lead feature only.
  End: next piece in the issue, one line.
- Archive is a plain list of issues with their contents. No spine shelf,
  no filters. Subscribe is one line in the footer/colophon.

## Type and ink
- Two families total. Libre Franklin (grotesque) for masthead, headlines and
  apparatus; Vollkorn at text sizes for body, deks and captions.
  Fraunces, Newsreader and IBM Plex Mono are deleted — cream + Fraunces +
  forest green is the generated-editorial default this issue exists to break.
- Newsprint ground `#f2f0e9`, near-black ink, two riso inks only:
  hunter green `#17452f` and fluorescent orange `#ff4d00`, used sparingly
  (rules that matter, Index numerals, department labels, cover).
  No forest-field sections, no dark plates.

## Imagery
- One cover image, two-ink riso logic (flat spot inks, halftone, grain,
  misregistration). Inside: documents and spot art, evidence over scenes.
  No fake-people portraits, no literal AI illustration, no metaphor captions.
- Hard-stuff builder owns the riso pipeline (`tools/riso_pipeline.py`) and
  final art; slots are marked `data-riso`. OG cards regenerate in this system.

## Copy rules
- No aphorism deks. No "not X but Y". No CSS-truncated text anywhere;
  contents entries are title + author, first line revealed on hover/focus.
- Specific nouns, numbers, named places. Contributors disagree in print.
  Letters and corrections exist. Lengths vary by department by design.

## Interaction
- Editorial only: contents first-line reveal, specimen scrub (lagged),
  annotation note lighting, Index numerals settling, view-transition page
  turn. Native scroll, no sticky apparatus, reduced-motion and no-JS complete.
- Hooks: `[data-riso]`, `[data-specimen]`, `[data-note-ref]`, `[data-count]`.
