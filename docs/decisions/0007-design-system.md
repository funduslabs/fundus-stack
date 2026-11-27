# 0007: Design system in @fundus/ui

- Status: proposed
- Date: 2026-11-27

## Context

ADR 0003 made `@fundus/ui` the home of the shared login screen and left visual
design for later. Every product now needs more than a login: forms, tables,
dialogs, navigation and an application frame. Built per product, these would
drift apart, and accessibility would be solved (or not) many times over.

Large organisations review accessibility (WCAG 2.2 AA, often required for
internal tools), expect a consistent experience across the products they buy,
and want them to match their corporate design. Products are self-hosted, so
nothing may load from third-party CDNs at runtime.

## Decision

`@fundus/ui` becomes the design system of the stack: presentational React
components, layouts and screens.

- **Presentational only.** Components render props and report user intent
  through callbacks. No data fetching, no business rules, no product logic;
  interaction state (open, focused, pressed) is fine. Example: `DataTable`
  asks to be sorted, the product sorts.
- **Behaviour from Radix UI** (the `radix-ui` package), plus `cmdk` for command
  menus and `sonner` for toasts. They provide keyboard support, focus management
  and ARIA semantics, which we would not get right on our own.
- **Styling with Tailwind CSS v4** and design tokens as CSS variables. Every
  colour is a `light-dark()` pair, so light, dark and system themes need no
  extra classes and nest. The package ships:
  - `@fundus/ui/styles.css`: precompiled, for products without Tailwind.
  - `@fundus/ui/theme.css`: the tokens as a Tailwind theme, for products that
    use Tailwind, which also gives product code the same utilities.
- **Branding through variables.** Products and customers override `--fui-accent*`
  (and any other token) without forking components.
- **Look:** dense, calm product UI with a tactile touch. Every surface is one
  of four materials lit from above (chassis, panel, well, key), with engraved
  dividers, printed small-caps labels, status LEDs and a subtle grain that
  products can turn off. 14px body text, 36px default controls, Inter.
- **Translatable.** Every built-in string can be replaced through `labels`
  props; English is the default.
- **Storybook** in `packages/ui` documents every component. Every story is also
  a Vitest test that renders it and runs axe; colour contrast is checked in the
  browser by the Storybook a11y addon.
- **Layout building blocks** (`AppShell`, `Sidebar`, `Page`, `AuthLayout`) live
  here. The planned `@fundus/app-shell` composes them with tenant, user and
  product switching, which need `@fundus/auth`.

## Consequences

- Products get accessible, consistent UI for free and only write product logic.
- Changing a component changes every product after the next release; visual
  changes need care and a changeset.
- `@fundus/ui` now has runtime dependencies (Radix, cmdk, sonner, lucide-react,
  class-variance-authority, tailwind-merge). Renovate keeps them current.
- Products that use Tailwind must use v4 to consume `theme.css`.
- React Server Components need `"use client"` boundaries in the product for now;
  the bundle does not add the directive.

## Alternatives considered

- **Copy-in components (shadcn/ui style):** each product would own and diverge
  its copy, the opposite of a shared building block.
- **Base UI instead of Radix:** promising and actively developed, but Radix is
  more widely known and battle-tested; both are headless, so a later switch
  would not change the visual layer.
- **A full component framework (MUI, Mantine, Chakra):** faster start, but a
  strong visual identity of its own, heavier runtime styling and less control
  over density and accessibility details.
- **Plain CSS or CSS Modules:** no build dependency for consumers, but slower
  to write and no shared utility vocabulary for product code. The precompiled
  `styles.css` gives non-Tailwind products the same independence.
