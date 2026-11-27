# 0009: Flat, warm visual language

- Status: proposed
- Date: 2026-11-27

## Context

ADR 0007 gave `@fundusstack/ui` a tactile look: four materials lit from above, with
sheens, bevels, inner shadows, engraved dividers, glowing LEDs and a grain on
the canvas, an indigo accent and Inter throughout. In practice that look reads
as a desktop application more than a calm web tool, adds many layered shadows
to every control, and gives Fundus no recognisable identity of its own.

Fundus products sit in front of architects, security and compliance teams.
They should feel trustworthy and editorial rather than glossy, and work as
well in a dense console as on a sign-in page.

## Decision

Replace the tactile look with a flat, warm one. The token and component APIs
stay; only values and a few utilities change.

- **Colour.** Warm, paper-like cream neutrals in light mode (`#f5f4ef` canvas,
  `#fbfbf8` surfaces), cool near-black in dark mode (`#101013`). Primary
  actions are ink on paper, paper on ink (new `--fui-primary*` tokens).
- **Two brand colours, one job each.** Orange (`--fui-accent*`, `#fa500f`)
  marks what you act on: focus, checked controls, the active tab, links,
  selection. Chalkboard green (`--fui-data*`, `#24603f`, a lighter mint in
  dark mode) marks what you read: charts, progress, status, informational
  badges. Neither is a fill behind text; text uses the `-fg` variants.
- **Spectrum.** Mint to chalkboard with one orange step
  (`--fui-spectrum-1…5`), used in flat, hard-edged bands (`spectrum`
  utility), never as a soft blur.
- **Shape.** Hairline borders instead of shadows; only floating panels
  (menus, popovers, dialogs) cast a soft shadow. Near-square corners
  (radius scale 1 to 8px). Status lights are small flat squares.
- **Type.** Inter for body text, Geist for headings (medium weight, slightly
  tight), Space Mono for uppercase labels and DM Mono for code. All are open
  source and available through Fontsource.
- **Utilities.** `panel-sheen` and `key-sheen` are removed; `engraved-t` /
  `engraved-b` become the hairline dividers `rule-t` / `rule-b`; `label-caps`
  is now monospaced; `spectrum` is new. Shadow tokens keep their names and
  resolve to no shadow, so product code using them stays valid.

## Consequences

- Fewer layered effects: simpler CSS, crisper rendering, easier contrast work.
- A recognisable identity: warm paper, ink actions, an orange signal.
- Products ship three more font files (Geist, Space Mono, DM Mono). Missing
  faces fall back to Inter and the system font, so nothing breaks.
- `@fundusstack/ui` has not been released yet, so the removed utilities need no
  migration.

## Alternatives considered

- **Keep the tactile look and only change the colours:** keeps the heavy
  layered shadows and the desktop-app feel.
- **Other heading faces:** Hanken Grotesk and Schibsted Grotesk come close and
  stay available in the Storybook toolbar for comparison; Geist has the tighter,
  more geometric shapes wanted for headings.
