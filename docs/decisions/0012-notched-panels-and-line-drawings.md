# 0012: Notched panels and line drawings

- Status: proposed
- Date: 2026-11-30

## Context

ADR 0009 made the look flat and warm: cream paper, hairlines, near-square
corners. It gives every panel the same rectangle, so a card that introduces a
feature or a product looks like a card that holds a form. Drawings on the
website are filled axonometric boxes in the greens of the spectrum; at small
sizes the fills and outlines merge, and they read as decoration rather than
as a picture of how something works.

Technical audiences respond to drawings that look like engineering diagrams:
thin outlines, visible parts, one part singled out.

## Decision

- **Notched panels.** Cards that introduce a feature, a product or an option
  cut their top-right corner at 45°. The border follows the cut at the same
  weight and colour. The
  `notch` utility does this (size via `--notch`, default 18px); `Card` takes
  `notched`. Panels that hold controls (forms, tables, dialogs, menus) stay
  rectangular, so the notch keeps its meaning.
- **Line drawings.** Axonometric drawings are outlines at one hairline weight
  in a muted ink, on parts with softly rounded corners, with faces filled in
  the surface tones only to hide what is behind them. Parts carry small
  machined details (rings, bolts, grooves, vents, belt segments) instead of
  colour.
- **One part in focus.** Exactly one part per drawing is in focus: filled in
  the chalkboard green of the `data` tokens, outlined in its darker shade.
  Orange stays for what you act on and does not appear in drawings.
- **Drawing area.** A drawing inside a card sits in an area inset from the
  card's edge, with no border of its own, and fits it.

## Consequences

- Feature and product cards are recognisable at a glance; the notch is the
  one shape the brand owns.
- Line drawings stay legible at 1x and fit cream, ink and chalk sections,
  because every colour comes from tokens.
- Where `corner-shape` is supported the bevel is native: border, background
  and focus ring follow the cut. Elsewhere the notch falls back to `clip-path`
  with a drawn diagonal, which also clips shadows and outside focus rings;
  notched panels have no shadow, and the fallback moves the focus ring inside.
- The website's drawings and cards change with this ADR; the PNG
  illustrations keep their filled style until they are redrawn.

## Alternatives considered

- **Only `clip-path`:** works everywhere, but the diagonal has to be drawn
  separately and focus rings and shadows are clipped. Kept as the fallback.
- **Only `corner-shape: bevel`:** the cleanest result, but not yet available
  in every browser the stack supports. Drop the fallback once it is.
- **Notch every panel:** turns the shape into noise and makes dense consoles
  harder to scan.
- **Keep filled drawings and only thin the outlines:** keeps the merging
  fills at small sizes and the many colours per drawing.
