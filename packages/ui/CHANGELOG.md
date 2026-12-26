# @fundusstack/ui

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart. The version of this package goes back from
  3.10.2 to 0.84.0, so raise it by hand: 0.84.0 is the newer one.

## 3.10.2

### Patch Changes

- b790e34: A `Logo` of the size `md` is at most 56 pixels wide on a phone, so the menu beside it in the top bar keeps its whole name.
- dac838a: On a narrow screen the choices of a `SegmentedControl`, the tabs of a `TabsList` and the buttons of `PageHeader` and `PageSection` go onto a further row instead of beyond the edge of the screen. Nothing changes on a wide screen.

## 3.10.1

### Patch Changes

- dcbf3da: A cell of a table keeps space above and below its content, so a row with two or more lines no longer touches the lines of its row. A row with one line of text is as high as before.

## 3.10.0

### Minor Changes

- d3d932f: `Logo` shows the logo of an organization whole, in its own proportions, on the background it can be seen on, with the initials
  as fallback.

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0

## 3.9.0

### Minor Changes

- f06c99c: `FeatureOffInDemo` has `onContact`, called when somebody opens "Talk to us".
- 9bc0c25: A minute into the step `email-code`, `LoginScreen` tells everybody what to do when no email with a code came. The host must not
  say that none was sent, because that would tell who has an account.

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0

## 3.8.0

### Minor Changes

- 7d3a9bd: `FeatureOffInDemo` stands in place of a feature that is off in a demo: an explanation in English or German and, with a
  `contactUrl`, the link "Talk to us".

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0

## 3.7.1

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0

## 3.7.0

### Minor Changes

- 20445b6: `UrlControl` is the form control of a URL: a custom one, or an address of a source, shown read-only with a link to where it is managed. `Combobox` takes a `ref` and `aria-describedby`, and its open list has an accessible name.

## 3.6.0

### Minor Changes

- c84e5a7: `SecretPicker` says with `isSourceRefused` that the secret source of the folder refuses the platform, and a folder with `isBindable: false` is shown as "Not bindable" and cannot be opened. A click on a folder keeps the focus in the search, so Backspace still goes up a level.
- 729243e: The value in `SecretCreateForm` and `SecretReplaceForm` keeps its line breaks, so a pasted PEM key is stored as it was pasted. The input stays masked and grows with the lines of the value; Enter submits while it is masked and adds a line while the value is shown.

## 3.5.0

### Minor Changes

- 430f4af: Add `PrincipalPicker`, which chooses users, teams and service accounts, and `AssignmentEditor`, which lists what is given with ways to add and remove, both from the host, with `principalKey` and the types `IPrincipalReference`, `IPrincipalCandidate` and `IAssignedItem`.
- 593df69: Add `SecretReplaceForm`, the form for a new value of a secret. `path` of `SecretCreateForm` is optional, for a product that asks for the folder itself.

### Patch Changes

- fea644c: The header of a table below a `DataTableToolbar` no longer covers the first rows on narrow screens.

## 3.4.0

### Minor Changes

- e01bf6e: Add `SecretControl`, the form control around a secret reference: the chip, a button that opens a popover for a `SecretPicker` or `SecretCreateForm`, and "Remove secret"; label, help text, `required` and `disabled` come from a surrounding `Field`. `SecretReference` takes the status `unknown`, `SecretPicker` an `error`, and it shows its actions only once the entries are loaded, so Enter chooses the first entry. `SecretCreateForm` announces its error and no longer submits a form around it.

### Patch Changes

- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0

## 3.3.3

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0

## 3.3.2

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0

## 3.3.1

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0

## 3.3.0

### Minor Changes

- f813468: Add the presentational secret components: `SecretReference` (a chip with path, name, source and status), `SecretPicker` (a command list over the folders of secrets, with search results, recently used secrets and "Create new secret here") and `SecretCreateForm` (name and masked value, checked like the platform checks them), translated into English and German.

## 3.2.2

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0

## 3.2.1

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0

## 3.2.0

### Minor Changes

- 6497278: A developer with `platform.develop_modules` runs a module from their own machine inside a tenant. The development
  section of the profile enters a slug and an address (`http` or `https`, host exactly `localhost` or `127.0.0.1`, with a
  port and nothing else), switches local modules on and off and removes them, and explains what to check when a module
  does not answer. The host checks every address again, loads each switched-on local module directly from its
  development server in place of the registered module with its slug, or last with a new slug, and runs the same checks
  as for every module. A banner on every page names the local modules and switches them off; every change loads the page
  again. A user without a local module loads no script from another origin.

  The UI kit has `AppShellBanner` and the `banner` slot of `AppShell`. `defineHostConfig` of `@fundusstack/build` no
  longer takes `devRemotes`, and `pnpm dev` of the host no longer reads `FUNDUS_DEV_REMOTES`: a module under development
  runs as a local module.

## 3.1.9

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0

## 3.1.8

### Patch Changes

- 366098e: Document every parameter and return value of the exported functions in JSDoc, and drop citations of old
  decisions from the comments. No change to the code.

## 3.1.7

### Patch Changes

- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0

## 3.1.6

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [f2f7f17]
  - @fundusstack/core@0.9.1

## 3.1.5

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0

## 3.1.4

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0

## 3.1.3

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0

## 3.1.2

### Patch Changes

- 9cc9cb5: The module tests use `@fundusstack/module-sdk/playwright` instead of `@fundusstack/storybook/playwright`.

## 3.1.1

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0

## 3.1.0

### Minor Changes

- b3c0a8b: `AppShellTopBarItem` takes a `count`, shown at its top right, e.g. of unread notifications: none for `0`, `99+` above 99. Screen readers skip it, so the item's `aria-label` says it too.

## 3.0.1

### Patch Changes

- da354e9: The example console and the foundations pages, shown only in Storybook, follow policy 07: one
  component per file of at most 40 lines per function, their props in `interfaces/`, named
  `handle<Event>` handlers and every text through the console's translations. The exports do not change.

## 3.0.0

### Major Changes

- 9c9c3f2: No file of the kit has more than 200 lines (policy 07 § 7.3 (8)), and `components/` holds only
  components (§ 7.3 (10)). `CommandDialog`, `DataTableToolbar`, the submenu parts of `DropdownMenu` and
  `ContextMenu` and the drawer of `AppShell` have files of their own; `useCommandMenuShortcut`,
  `commandMenuShortcutKeys` and the props of `CommandMenuTrigger` move to `hooks/`, `services/` and
  `interfaces/`. The stories added since follow § 7.6 (5), and every exported component has a story
  next to its file.

  Breaking: `CommandMenuTriggerProps` is `ICommandMenuTriggerProps`. The other exports keep their names.

- 6b1d9b2: The kit follows policy 07 § 7.7 and § 7.12: every property of its interfaces and every array in them
  and in parameters is `readonly`, the aliases of Radix parts (`Dialog`, `PopoverTrigger`, `Select`, …)
  are components of their own, the toast store and Tailwind's class merge are created once with
  `memoize` of `@fundusstack/core` (a new dependency), and the icon tables are `as const` constants.

  Breaking: `toast.success(title)`, `toast.error`, `toast.warning`, `toast.info` and `toast.loading`
  are `toast(title, { variant: "success" })` and so on; `toast.promise` is `toastPromise` and
  `toast.dismiss` is `dismissToast`. Callbacks that take an array (`onValueChange` of a
  `DataTableFilter` group) get a `readonly` one. The host uses the new API.

### Patch Changes

- 3b1fb85: Every export of the kit has a JSDoc comment with a summary, `@param` and `@returns`, and every property
  of its interfaces is documented (policy 07 § 7.13). Editors show them wherever a component is used.
- d83db7a: The components follow policy 07 § 7.9 and § 7.6 (5): no function is longer than 40 lines or more
  complex than 10, and every handler passed to an `on<Event>` prop is a named `handle<Event>` function.
  Long components are split into parts (`DataTable` into its head cells, body and rows, `Sidebar` into
  `SidebarStack`, `SidebarGroup` and `SidebarItem` files, the `AppShell` drawer, `Combobox`,
  `CommandMenu`, `Field`, `DataTableFilter`, `Pagination`), with their logic in hooks and services. The
  components look and behave as before; the exports do not change.

## 2.0.2

### Patch Changes

- 3c7d1a8: A keyboard can reach and scroll a `CodeBlock` and a `ScrollArea` (WCAG 2.1.1), and the description of a disabled `RadioGroupItem` is no longer dimmed, so it meets the colour contrast.
- 5ad80b7: The tests of the kit are module tests in Playwright against its Storybook and package tests in `test/`, no longer jsdom tests in `src/`. `Code`, `Label`, `Text`, `Textarea`, `DataTableFilter` and `UiTranslationProvider` have stories of their own. No change to the components.

## 2.0.1

### Patch Changes

- 4c98773: The tests in `src/` narrow with `assert.exists` instead of non-null assertions (policy 07 § 7.7 (5)). No change to the components.

## 2.0.0

### Major Changes

- ee40a3b: The `LoginScreen` is split into one component per step, and its types follow the names of policy 07
  § 7.6. Breaking: `LoginStep`, `LoginAction`, `MfaSubmission` and `LoginScreenProps` are now
  `ILoginStep`, `ILoginAction`, `IMfaSubmission` and `ILoginScreenProps`, and the prop `pending` is
  `isPending`. The screen looks and behaves as before. The host uses the new names.
- e616918: Every file of the kit has one export, named like the file, and names follow policy 07 § 7.6.
  Breaking:

  - Every exported interface and type starts with `I`: `ButtonProps` is `IButtonProps`, `DataTableColumn`
    is `IDataTableColumn`, `ComboboxOption` is `IComboboxOption`, and so on.
  - `navigationIcons` is `NAVIGATION_ICONS`.
  - Boolean props of the kit's own start with `is`, `has` or `should`: `loading` → `isLoading` (`Button`,
    `IconButton`, `DataTable`, `CommandMenu`), `dot` → `hasDot`, `animated` → `isAnimated`, `notched` →
    `isNotched`, `copyable` → `isCopyable`, `clearable` → `isClearable`, `sortable` → `isSortable`,
    `showCaption` → `isCaptionShown`, `hideClose` → `isCloseHidden`, `hideLabel` → `isLabelHidden`,
    `autoResize` → `shouldAutoResize`, `collapsible` → `isCollapsible`, `active` → `isActive`, `live` →
    `isLive`, `truncate` → `shouldTruncate`, `mobileNavOpen` → `isMobileNavOpen`, `decorative` of `KbdShortcut` → `isDecorative`. Props named like the
    HTML attribute or Radix prop they pass on (`disabled`, `open`, `asChild`) keep their names.

  The host uses the new names.

## 1.5.0

### Minor Changes

- 27969aa: `KbdShortcut` takes `decorative`: the keys are drawn as generated content and
  hidden from assistive technology, so a control around them keeps its label as
  its visible text (WCAG 2.5.3, Label in Name). `CommandMenuTrigger` uses it, and
  `Avatar` draws its initials the same way, so the name of a button with an
  avatar and a name starts with that name.

## 1.4.0

### Minor Changes

- 0d703d0: **Breaking:** the sign-in methods of the `LoginScreen` are types of this
  package, and `@fundusstack/auth` is no longer published. Its published version
  1.0.1 stays available.

  - `IAuthMethod`, `IEmailCodeMethod` and `ISsoMethod` replace `AuthMethod`,
    `EmailCodeMethod` and `SsoMethod` of `@fundusstack/auth`; import them from
    `@fundusstack/ui`.
  - Single sign-on is OIDC only: the `saml` method is gone.
  - `breakGlassOnly` of the `email-code` method is `isBreakGlassOnly`.
  - `isSsoMethod`, `ssoMethods` and `emailCodeMethod` are not exported any more.
  - The role-based `definePolicy`, the transitional `AuthProvider` and
    `requireSession`, and `Principal` and `Session` are deleted without a
    replacement here: authorisation is a SpiceDB check behind the platform's
    authorisation API, and sessions belong to `service-platform`.

- bef1074: **Breaking:** the packages move from `@funduslabs` on GitHub Packages to
  `@fundusstack` on npm (`https://registry.npmjs.org/`). The code is the same;
  only the scope and the registry change. Releases of the old names stop, and
  the old names are deprecated.

  Migrate a consumer once:

  1. Replace the scope in every `package.json`, import, filter and script, for
     example with
     `git grep -lz '@funduslabs' | xargs -0 perl -pi -e 's/\@funduslabs\b/\@fundusstack/g'`.
  2. Point the scope at npm instead of GitHub Packages. The packages are
     restricted, so reading them needs a token of the npm organisation
     `fundusstack`. In `.npmrc`:

     ```ini
     @fundusstack:registry=https://registry.npmjs.org/
     //registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
     ```

     In CI, set `NODE_AUTH_TOKEN` to a read-only npm token for `@fundusstack`
     (`actions/setup-node` with `registry-url: https://registry.npmjs.org`).
     Locally, run `npm login` as a member of the organisation.

  3. Run `pnpm install` to rewrite the lockfile.

- e32a3dc: **Breaking:** the UI kit translates its own texts with i18next. They are
  resources in `locales/en/ui.json` and `locales/de/ui.json` and follow the
  language that the new `UiTranslationProvider` sets; without it, and for a
  language the kit does not have, they are English.

  - Render `<UiTranslationProvider language={language}>` once at the root of the
    app. The host does, so modules get the user's language without doing
    anything.
  - The translation tables are gone: `labels` of `LoginScreen`, `CommandMenu`,
    `DataTable`, `DataTableFilter`, `Pagination` and `AppShell`, and the exports
    `loginScreenLabels`, `LoginScreenLabels`, `CommandMenuLabels`,
    `DataTableLabels`, `DataTableFilterLabels` and `PaginationLabels`.
  - `CommandMenu` takes a `placeholder` for a search that says what it finds.
  - The single text props that remain (`closeLabel` of `DialogContent` and
    `SheetContent`, `dismissLabel` of `Alert`, the labels of `CopyButton`,
    `Combobox` and `Toaster`, the `aria-label` of `Breadcrumb` and
    `SidebarContent`) default to the kit's text in the page's language instead
    of English.

  The host renders `UiTranslationProvider` in the console and on the screens
  before it, passes no translation tables any more, and translates the
  placeholders of the webhook form and the name of the redeliver button.

### Patch Changes

- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.
- 04eac69: The source folders follow policy 07 § 7.2: the layouts are in `components/`, the `LoginScreen` and its
  sign-in methods in `modules/login/`, the example console and the foundations pages of Storybook in
  `modules/console/` and `modules/foundations/`, and the helpers of `lib/` in `services/` and
  `constants/`. The exports of the package do not change.
- 79a69cf: No `.tsx` file of the kit outside its stories holds a literal text any more:
  the example console in Storybook takes its texts from i18next resources, and
  oxlint's `react/jsx-no-literals` keeps it so. The published components do not
  change.

## 1.3.0

### Minor Changes

- e76cda0: **Breaking:** `Toaster` and `toast` are built on Radix UI Toast instead of
  sonner, so toasts need no patched dependency to pass the Content Security
  Policy.

  - `toast(title, options)`, `toast.success`, `error`, `warning`, `info`,
    `loading`, `promise` and `dismiss` remain. The options are `id`,
    `description`, `action` (`label`, `onClick`) and `duration`; sonner's other
    options are gone. `promise` returns the promise, and its titles are not
    functions of the outcome.
  - `Toaster` takes `position`, `duration`, `label` and `listLabel` only.

### Patch Changes

- @funduslabs/auth@1.0.1

## 1.2.0

### Minor Changes

- 9cfcc8d: Add `AppShellTopBar` and the `topBar` of `AppShell`: one bar across the whole window, above sidebar and content, with a centred middle, e.g. for the search of a command menu. With a top bar, the button that opens the navigation on small screens sits there instead of in `AppShellHeader`.
- 4ce1232: Avatars are always green. `PageHeader` takes `back`, a link to the parent page shown above the breadcrumb, and every detail page of the console has one. On narrow screens the top bar's command menu trigger is an icon, the organization shows only its avatar and the product name shrinks; on wider ones the search moves aside instead of being squeezed when the start needs the room. The mobile navigation drawer has a visible title and a close button (`navigationTitle`, `labels.closeNavigation`, `useInAppShellDrawer`), and the console's sidebar leaves out its back link there. The user menu lists only its options. Names of users, teams, service accounts, roles and permissions in tables link to their pages.
- 6c125f1: New `CommandMenu`: a command palette over grouped items (`CommandMenuGroup`, `CommandMenuItem`) that go to a page, open an object or run an action. It filters by every word of the search, ignoring case and diacritics, in the label, description and keywords; a group with `shouldFilter: false` shows server results as they are. While `loading` the footer says it is searching instead of finding nothing, and a status announces both to screen readers. Arrow keys, Home and End move, Enter selects, Escape closes, and an item runs once the menu has closed and given focus back, so a dialog it opens returns focus there. It is flat: a hairline and no shadow. Texts come through `labels` (`CommandMenuLabels`).

  New `CommandMenuTrigger`, a header button that looks like a search field and shows the shortcut, `useCommandMenuShortcut`, which toggles the menu on ⌘K or Ctrl+K anywhere on the page, and `commandMenuShortcutKeys`, the keys of the user's platform.

  `CommandDialog` takes `contentProps` for its panel, such as `className` or `onCloseAutoFocus`.

- 76c0cda: New `DataTableFilter`: a filter button with a menu of checkable values per property and a removable chip for each property that filters. `DataTableToolbar` now puts the search on the left and the filters on the right. `CardFooter` takes `tone` (`warning`, `danger`) for a notice about the whole card and leaves more room above it. A `Badge` is only as wide as its text, also in column layouts, and the required star sits closer to its label.
- 8c5db3b: Add `DataTableToolbar`, the bar above a table, outside its card, with filters on the left and the search field on the right. Table headers are no longer set in capitals. Toasts appear in the top right by default. New `danger-ghost` button variant for quiet destructive actions: ghost at rest, light red on hover. `DataTable` takes `onRowClick`: the whole row opens on click and highlights on hover; table rows no longer highlight on hover otherwise. The table header and `DataTableToolbar` stick to the top while the page scrolls. The header draws its card's top edge, so it keeps its rounded corners while stuck; a table draws its own frame, and inside a `Card` uses the card's frame instead, so it looks the same with or without one; do not put it into a box that clips its overflow. New `TableCellText`: a cell's main text with a quieter line below, e.g. a name and its email address. `Badge` is an outline tag with the cut corner of ADR 0012 in sentence case instead of monospaced capitals in a tinted box; with `dot` the dot carries the tone, without it the label does. The neutral tone has a sunken fill, so inactive states recede. A `danger` status dot is a diamond. With the new `animated` prop (off by default) the dot moves by tone: `success` and `info` ping, `warning` turns in ticks, `danger` shakes now and then; reduced motion stops the motion. `Page` is as wide as the window: its `width` prop is deprecated and ignored. The sidebar's group labels are set in sentence case in the text face instead of monospaced capitals. Buttons, `SidebarItem` and `CommandMenuTrigger` give way when pressed: they shrink a little, and sidebar items and primary and danger buttons darken. A button that opens a menu or popover only darkens, so its popup is not placed against the shrunken button. New `SidebarStack`: the content of a `SidebarContent` as a navigation stack; when its `level` changes, the old content slides out and the new one in, as a push or pop on a native navigation stack. The current `SidebarItem` stands out more: a lighter fill with a strong border, full-strength text and icon, and a bar in the accent along its left edge. A `DropdownMenu` closed with the pointer no longer hands focus back to its trigger, so the trigger shows no focus ring after a click; closed with the keyboard, it still does. The text of `Sidebar`, `AppShellTopBar` and `DropdownMenuContent` cannot be selected, so clicking around the navigation never highlights it. New `FlipText`: a short label that turns like a rotating number plate, as a box rolling over its horizontal axis, when its `value` changes; its content, e.g. a name with a chevron, turns as one. With `order`, the position in the list the value was picked from, it rolls towards the new item: up from below for a later one, down from above for an earlier one. The `sidebar` of `AppShell` is optional: without one, the content fills the whole width and the top bar offers no drawer. New `AppShellTopBarItem`: a button of the top bar, e.g. a menu trigger, whose inside shrinks and darkens when pressed while the button keeps its size, so a menu placed against it does not shift.

## 1.1.1

### Patch Changes

- 833af06: `AlertDialogContent` stays within the viewport and scrolls when its content is taller, like `DialogContent`, so its actions stay reachable at narrow widths and high zoom (WCAG 2.2 Reflow).

## 1.1.0

### Minor Changes

- 0512a3a: `NavigationIcon` and `navigationIcons`: the icon set whose names a product manifest gives its navigation entries (`server`, `book`, `shield`, …), with `isNavigationIconName`; an unknown name shows a neutral icon.

## 1.0.0

### Major Changes

- 4f707f8: The `LoginScreen` is a controlled step machine for passwordless sign-in (ADR 0014): `step` (`LoginStep`: `email`, `email-code`, `mfa`, `mfa-enrollment`, `recovery-codes`) with the callbacks `onEmailSubmit`, `onEmailCodeSubmit`, `onResendCode`, `onMfaEnroll`, `onMfaSubmit` (`MfaSubmission`), `onRecoveryCodesSaved` and `onRestart`. `disabledActions` (`LoginAction`: `submit`, `resend`, exported) turns off single actions after a rate limit. SSO enforcement (`breakGlassOnly`) puts the code form behind an emergency-account entry. English and German texts ship as `loginScreenLabels`. New component `QrCode`. `CopyButton` catches clipboard failures and announces `failedLabel`. Breaking: `onPasswordSignIn` and the `password` label are removed, and `labels` has new keys.

### Patch Changes

- 3538908: The README lists every export of the package, its types included.
- Updated dependencies [4f707f8]
- Updated dependencies [3538908]
  - @funduslabs/auth@1.0.0

## 0.1.0

### Minor Changes

- 2ac60bf: Turn `@funduslabs/ui` into the Fundus design system: design tokens with light, dark
  and system themes (`@funduslabs/ui/styles.css`, `@funduslabs/ui/theme.css`), accessible
  components built on Radix UI (buttons, forms, menus, dialogs, sheets, command
  palette, toasts, tabs, tables, data table and more), layouts (`AppShell`,
  `Sidebar`, `Page`, `AuthLayout`), a tactile material system (chassis, panel,
  well, key utilities, engraved dividers, LEDs, subtle grain), `StatusIndicator`
  and `Readout` and a styled, translatable `LoginScreen`
  (new optional props: `logo`, `methodIcons`, `pending`, `footer`, `labels`).
- 25954c9: Give `@funduslabs/ui` a flat, warm visual language (ADR 0009): cream and near-black
  neutrals, hairline borders instead of shadows, near-square corners, ink-black
  primary buttons (new `--fui-primary*` tokens), an orange accent for controls,
  a chalkboard green for data display (new `--fui-data*` tokens and a `data`
  tone on `Badge`, `Progress`, `StatusIndicator`, `Timeline` and `Text`;
  `Progress` defaults to it) and a mint-to-green `spectrum` (tokens and utility). Headings use Geist
  (`--font-display`), labels Space Mono (`--font-label`), code DM Mono. The
  `panel-sheen` and `key-sheen` utilities are removed and `engraved-t` /
  `engraved-b` are now `rule-t` / `rule-b`.
- bb608da: Add notched panels (ADR 0012): a `notch` utility that cuts the top-right corner
  of a panel at 45° with the hairline following the cut (size via `--notch`), and
  a `notched` prop on `Card`.

### Patch Changes

- c7544a7: Docs: point the README to ADR 0014, which replaces password login with a one-time email code and MFA steps in the next major release.
- Updated dependencies [c7544a7]
- Updated dependencies [3c649ba]
  - @funduslabs/auth@0.1.0
