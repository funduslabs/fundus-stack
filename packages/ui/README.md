# @fundus/ui

The Fundus design system: accessible, presentational React components,
layouts and the shared login screen that every Fundus product is built with
([ADR 0007](../../docs/decisions/0007-design-system.md)).

- **Presentational only:** components render props and report user intent; the
  product owns data, rules and state.
- **Accessible:** behaviour from [Radix UI](https://www.radix-ui.com) and
  [cmdk](https://cmdk.paco.me); every story is tested with axe.
- **Themeable:** light, dark and system themes and a brand accent via CSS variables.
- **Translatable:** built-in strings can be replaced through `labels` props.

## Setup

```bash
pnpm add @fundus/ui
```

Without Tailwind, import the precompiled stylesheet once:

```ts
import "@fundus/ui/styles.css";
```

With Tailwind CSS v4, import the tokens instead (gives your code `bg-surface`,
`text-fg-muted`, `shadow-raised`, …):

```css
@import "tailwindcss";
@import "@fundus/ui/theme.css";
```

Then wrap the app once and pick a theme:

```tsx
import { Toaster, TooltipProvider } from "@fundus/ui";

// <html data-theme="system">  (light | dark | system)
<TooltipProvider>
  <App />
  <Toaster />
</TooltipProvider>;
```

The base styles also give every enabled interactive element (buttons, links,
menu items, tabs, checkboxes, …) a pointer cursor, including your own buttons;
a `cursor-*` class overrides it.

Components are set in Inter: add `@fontsource-variable/inter` or serve Inter
yourself.

## Components

| Area         | Exports                                                                                                                                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Basics       | `Button`, `IconButton`, `Badge`, `Avatar`, `AvatarGroup`, `Kbd`, `KbdShortcut`, `Spinner`, `Separator`, `Skeleton`, `Heading`, `Text`, `Code`, `Link`, `CopyButton`, `CodeBlock`, `Toggle`, `ToggleGroup` |
| Forms        | `Field`, `Fieldset`, `Label`, `Input`, `Textarea`, `Checkbox`, `RadioGroup`, `Switch`, `Select`, `Slider`, `SegmentedControl`, `Combobox`, `useFieldControl`                                              |
| Overlays     | `Tooltip`, `Popover`, `DropdownMenu`, `ContextMenu`, `Dialog`, `AlertDialog`, `Sheet`, `Command`, `CommandDialog`, `Toaster`, `toast`                                                                     |
| Navigation   | `Tabs`, `Accordion`, `Breadcrumb`, `Pagination`                                                                                                                                                           |
| Data display | `Card`, `Table`, `DataTable`, `EmptyState`, `Alert`, `Progress`, `ScrollArea`, `DescriptionList`, `Timeline`, `StatusIndicator`, `Readout`                                                                |
| Layouts      | `AppShell`, `AppShellHeader`, `AppShellBody`, `Sidebar` (+ `SidebarHeader`, `SidebarContent`, `SidebarGroup`, `SidebarItem`, `SidebarFooter`), `Page`, `PageHeader`, `PageSection`, `AuthLayout`          |
| Screens      | `LoginScreen`                                                                                                                                                                                             |
| Utilities    | `cn`, `buttonVariants`, `badgeVariants`                                                                                                                                                                   |

```tsx
import { LoginScreen } from "@fundus/ui";

<LoginScreen
  productName="Fundus Audit"
  methods={[{ type: "oidc", id: "entra", label: "Microsoft Entra ID" }, { type: "password" }]}
  onSsoSignIn={(method) => startSso(method.id)}
  onPasswordSignIn={({ email, password }) => signIn(email, password)}
/>;
```

## Materials

Every surface is one of four materials, lit from above, so tactile controls
never sit on flat paper. Use the same utilities when building product UI:

| Material | Utilities                                                                     | Used by                             |
| -------- | ----------------------------------------------------------------------------- | ----------------------------------- |
| Chassis  | `surface-chassis` (gradient and grain; `--fui-texture: none` turns grain off) | Canvas, sidebar                     |
| Panel    | `panel-sheen` + `shadow-card` / `shadow-popover` / `shadow-dialog`            | Cards, dialogs, menus               |
| Well     | `shadow-sunken`                                                               | Inputs, tracks, code, table headers |
| Key      | `key-sheen` + `shadow-raised`                                                 | Buttons, toggles, active items      |

Details: `engraved-t` / `engraved-b` (engraved dividers), `label-caps` (printed
labels), `led` with `--led` (status lights).

## Branding

Override the accent (or any `--fui-*` token) after the stylesheet:

```css
:root {
  --fui-accent: #0a7c66;
  --fui-accent-hover: #086a57;
  --fui-accent-subtle: light-dark(#e6f4f1, rgb(10 124 102 / 0.18));
  --fui-accent-fg: light-dark(#086a57, #6fd6bf);
  --fui-ring: rgb(10 124 102 / 0.7);
}
```

The typeface is a token too. For example, to use Hubot Sans
(`@fontsource-variable/hubot-sans`), reset Inter's OpenType features as well:

```css
:root {
  --font-sans: "Hubot Sans Variable", ui-sans-serif, system-ui, sans-serif;
  --fui-font-features: normal;
}
```

Monospace text (IDs, code, `font-mono`) defaults to weight 500, because mono
faces are drawn thinner than their sans counterparts. Tune it with
`--fui-mono-weight`.

## Development

```bash
pnpm storybook        # http://localhost:6006
pnpm --filter @fundus/ui test
```

The Storybook toolbar switches theme and typeface (candidates: IBM Plex Sans +
IBM Plex Mono, Hubot Sans, Inter). "Examples / Gateway console" is a small
navigable app and "Foundations / Type specimen" shows every text style, for
judging both on realistic content.

Every component has stories in `*.stories.tsx` next to it. `src/stories.test.tsx`
renders every story in Vitest and fails on axe violations, so a new story is
also a new accessibility test. Colour contrast is checked in Storybook's
Accessibility panel.

Adding a component: keep it presentational, accept `className`, take
user-facing strings as props with English defaults, write stories for its
states, export it from `src/index.ts` and add it to the table above.
