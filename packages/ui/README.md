# @fundusstack/ui

The Fundus design system: accessible, presentational React components,
layouts and the shared login screen that every Fundus product is built with.

- **Presentational only:** components render props and report user intent; the
  product owns data, rules and state.
- **Accessible:** behaviour from [Radix UI](https://www.radix-ui.com) and
  [cmdk](https://cmdk.paco.me); every story is tested with axe.
- **Themeable:** light, dark and system themes and a brand accent via CSS variables.
- **Translated:** the kit's own texts (close buttons, table sorting, the login
  screen, …) come from i18next in English and German and follow the page's
  language; see [Language](#language).

## Setup

```bash
pnpm add @fundusstack/ui
```

Without Tailwind, import the precompiled stylesheet once:

```ts
import "@fundusstack/ui/styles.css";
```

With Tailwind CSS v4, import the tokens instead (gives your code `bg-surface`,
`text-fg-muted`, `shadow-raised`, …):

```css
@import "tailwindcss";
@import "@fundusstack/ui/theme.css";
```

Then wrap the app once and pick a theme:

```tsx
import { Toaster, TooltipProvider, UiTranslationProvider } from "@fundusstack/ui";

// <html data-theme="system">  (light | dark | system)
<UiTranslationProvider language={language}>
  <TooltipProvider>
    <App />
    <Toaster />
  </TooltipProvider>
</UiTranslationProvider>;
```

The base styles also give every enabled interactive element (buttons, links,
menu items, tabs, checkboxes, …) a pointer cursor, including your own buttons;
a `cursor-*` class overrides it.

Fonts (all open source, served by the product):

| Role      | Face       | Package                      | Token            |
| --------- | ---------- | ---------------------------- | ---------------- |
| Body      | Inter      | `@fontsource-variable/inter` | `--font-sans`    |
| Headings  | Geist      | `@fontsource-variable/geist` | `--font-display` |
| Labels    | Space Mono | `@fontsource/space-mono`     | `--font-label`   |
| Code, IDs | DM Mono    | `@fontsource/dm-mono`        | `--font-mono`    |

Missing faces fall back to Inter and then the system font.

## Components

| Area         | Exports                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Basics       | `Button`, `IconButton`, `Badge`, `Avatar`, `AvatarGroup`, `Logo` (whole, in its own proportions, with the initials as fallback), `Kbd`, `KbdShortcut`, `Spinner`, `Separator`, `Skeleton`, `Heading`, `Text`, `Code`, `Link`, `CopyButton`, `CodeBlock`, `Toggle`, `ToggleGroup`, `QrCode`, `NavigationIcon` (the icon set `NAVIGATION_ICONS` that manifests name, checked by `isNavigationIconName`) |
| Forms        | `Field`, `Fieldset`, `Label`, `Input`, `Textarea`, `Checkbox`, `RadioGroup`, `Switch`, `Select`, `Slider`, `SegmentedControl`, `Combobox`, `useFieldControl`                                                                                                                                                                                                                                          |
| Overlays     | `Tooltip`, `Popover`, `DropdownMenu`, `ContextMenu`, `Dialog`, `AlertDialog`, `Sheet`, `Command`, `CommandDialog`, `CommandMenu`, `CommandMenuTrigger`, `Toaster`, `toast`, `toastPromise`, `dismissToast`                                                                                                                                                                                            |
| Navigation   | `Tabs`, `Accordion`, `Breadcrumb`, `Pagination`                                                                                                                                                                                                                                                                                                                                                       |
| Data display | `Card`, `Table`, `DataTable`, `EmptyState`, `Alert`, `FeatureOffInDemo`, `Progress`, `ScrollArea`, `DescriptionList`, `Timeline`, `StatusIndicator`, `Readout`                                                                                                                                                                                                                                        |
| Layouts      | `AppShell`, `AppShellBanner`, `AppShellTopBar`, `AppShellHeader`, `AppShellBody`, `Sidebar` (+ `SidebarHeader`, `SidebarContent`, `SidebarGroup`, `SidebarItem`, `SidebarFooter`), `Page`, `PageHeader`, `PageSection`, `AuthLayout`                                                                                                                                                                  |
| Screens      | `LoginScreen`                                                                                                                                                                                                                                                                                                                                                                                         |
| URLs         | `UrlControl`                                                                                                                                                                                                                                                                                                                                                                                          |
| Secrets      | `SecretReference`, `SecretControl`, `SecretPicker`, `SecretCreateForm`, `SecretReplaceForm`                                                                                                                                                                                                                                                                                                           |
| Access       | `PrincipalPicker`, `AssignmentEditor`, `principalKey`                                                                                                                                                                                                                                                                                                                                                 |
| Utilities    | `cn`, `buttonVariants`, `badgeVariants`, `useCommandMenuShortcut`, `commandMenuShortcutKeys`                                                                                                                                                                                                                                                                                                          |

Compound components export their parts:

| Component          | Parts                                                                                                                                                                                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Accordion`        | `AccordionItem`, `AccordionTrigger`, `AccordionContent`                                                                                                                                                                                                                                   |
| `AlertDialog`      | `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogAction`, `AlertDialogCancel`                                                                                                              |
| `Breadcrumb`       | `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`                                                                                                                                                                                             |
| `Card`             | `CardHeader`, `CardContent`, `CardFooter` (`tone` for a notice about the card)                                                                                                                                                                                                            |
| `DataTable`        | `DataTableToolbar` (above the table: search on the left, filters on the right), `DataTableFilter`                                                                                                                                                                                         |
| `Command`          | `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandSeparator`, `CommandShortcut`                                                                                                                                                                       |
| `ContextMenu`      | `ContextMenuTrigger`, `ContextMenuContent`, `ContextMenuGroup`, `ContextMenuLabel`, `ContextMenuItem`, `ContextMenuCheckboxItem`, `ContextMenuRadioGroup`, `ContextMenuRadioItem`, `ContextMenuSeparator`, `ContextMenuSub`, `ContextMenuSubTrigger`, `ContextMenuSubContent`             |
| `Dialog`           | `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogFooter`, `DialogClose`                                                                                                                                                         |
| `DropdownMenu`     | `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuGroup`, `DropdownMenuLabel`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuSeparator`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent` |
| `Popover`          | `PopoverTrigger`, `PopoverAnchor`, `PopoverContent`, `PopoverClose`                                                                                                                                                                                                                       |
| `RadioGroup`       | `RadioGroupItem`                                                                                                                                                                                                                                                                          |
| `SegmentedControl` | `SegmentedControlItem`                                                                                                                                                                                                                                                                    |
| `Select`           | `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectLabel`, `SelectItem`, `SelectSeparator`                                                                                                                                                                            |
| `Sheet`            | `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetBody`, `SheetFooter`, `SheetClose`                                                                                                                                                                 |
| `Table`            | `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCellText`, `TableCaption`                                                                                                                                                                          |
| `Tabs`             | `TabsList`, `TabsTrigger`, `TabsContent`                                                                                                                                                                                                                                                  |
| `ToggleGroup`      | `ToggleGroupItem`                                                                                                                                                                                                                                                                         |

Every interface and type is named `I<Name>` (policy 07 § 7.6): components with props of their own export
them as `I<Name>Props` (`IButtonProps`, `IDialogContentProps`, …). Further types: `IComboboxOption`,
`IDataTableColumn`, `IDataTableSort`, `ISortDirection`, `IDescriptionListItem`, `ITimelineItem`, `ILoginStep`, `ILoginAction`,
`IMfaSubmission`, `ILoginScreenProps`, `IAuthMethod`, `IEmailCodeMethod`, `ISsoMethod`, `ICommandMenuGroup`, `ICommandMenuItem`,
`IUrlControlAddress`, `IUrlControlSource`, `IUrlControlProblem`, `ISecretStatus`, `ISecretAddress`, `ISecretPickerEntry`, `ISecretDraft`, `IPrincipalReference`,
`IPrincipalCandidate`, `IAssignedItem` and `IUiTranslationProviderProps`.

A control that shows more text than its label, such as the keys of a
shortcut, keeps that text out of its visible label (WCAG 2.5.3, Label in
Name): `KbdShortcut` with `isDecorative` draws its keys as generated content
and hides them from assistive technology, and `Avatar` draws its initials
the same way, like a picture. `CommandMenuTrigger` names its button by
`label` alone and states the shortcut in `aria-keyshortcuts`.

Boolean props of the kit's own start with `is`, `has` or `should` (`isLoading`, `hasDot`, `isCloseHidden`,
`isLabelHidden`, `isCaptionShown`, `isSortable`, `isCollapsible`, `isActive`, `shouldTruncate`, …); props
that keep the name of the HTML attribute or Radix prop they pass on stay as they are (`disabled`,
`required`, `open`, `defaultOpen`, `asChild`).

`CommandMenu` is the command palette of a console, opened by
`CommandMenuTrigger` and by ⌘K or Ctrl+K (`useCommandMenuShortcut`). It
takes data, not children: groups of items with a label, an optional
description, icon (a name of the icon set), keywords and shortcut, and an
`onSelect` that runs once the menu has closed and given focus back. It
filters by the search itself (each word typed starts a word of the label
or description, or is a keyword in full); a group with `shouldFilter: false` holds
results the app already searched for, e.g. on a server, with `isLoading`
while they are on their way:

```tsx
const [open, setOpen] = useState(false);
const [search, setSearch] = useState("");
useCommandMenuShortcut(() => setOpen((current) => !current));

<CommandMenuTrigger label={t("search")} onClick={() => setOpen(true)} />
<CommandMenu
  open={open}
  onOpenChange={setOpen}
  search={search}
  onSearchChange={setSearch}
  isLoading={users.isFetching}
  groups={[
    { id: "pages", heading: t("goTo"), items: pages },
    { id: "users", heading: t("users"), shouldFilter: false, items: foundUsers },
  ]}
  placeholder={t("searchPagesAndUsers")} // "Search or type a command…" by default
/>;
```

```tsx
import { LoginScreen, type ILoginStep } from "@fundusstack/ui";

<LoginScreen
  productName="Fundus"
  methods={[{ type: "oidc", id: "entra", label: "Microsoft Entra ID" }, { type: "email-code" }]}
  step={step} // mapped from the status of `/auth/sign-ins`; its texts follow the `UiTranslationProvider`
  onSsoSignIn={(method) => startSso(method.id)}
  onEmailSubmit={(email) => createSignIn(email)}
  onEmailCodeSubmit={(code) => verifyEmailCode(code)}
  onResendCode={() => resendCode()}
  onMfaEnroll={(name) => enrollMfa(name)}
  onMfaSubmit={(submission) => verifyMfa(submission)} // { code } or { recoveryCode }
  onRecoveryCodesSaved={() => continueToReturnTarget()}
  onRestart={() => startOver()}
/>;
```

The platform signs in without passwords. The `LoginScreen` is a
controlled step machine:
the host calls the sign-in API and passes the current `ILoginStep` (`email`,
`email-code`, `mfa`, `mfa-enrollment`, `recovery-codes`); the screen holds
only its form fields. It enforces the input and display rules every host
needs: six-digit code fields with `autocomplete="one-time-code"`, no hint
whether an address exists, and secrets (the authenticator key, recovery
codes) rendered from props only, never stored.

`methods` lists the sign-in methods of the host as `IAuthMethod`s: at most
one `email-code` (`IEmailCodeMethod`, the 6-digit code by email) and one
`oidc` entry per identity provider (`ISsoMethod`, a single sign-on button that
calls `onSsoSignIn`). There are no passwords, and MFA is a step the server
decides, not a method. `isBreakGlassOnly` on the
`email-code` method puts the code form behind an emergency-account entry,
and `disabledActions` turns off the step's `submit` or the `resend` alone
while a rate limit (`Retry-After`) lasts. A minute into the
`email-code` step the screen tells everybody what to do when no email came, since the host must not say that none was
sent. `isPending` disables the form while a request is in progress.

The screen is the module `src/modules/login/`: one component per step (`EmailStep`, `EmailCodeStep`,
`MfaStep`, `MfaNameStep`, `MfaScanStep`, `RecoveryCodesStep`) and the small parts they share, so each
file stays within the limits of policy 07. Only `LoginScreen` and its types are exported.

`toast(title, options)` shows a toast and returns its id; `variant` (`success`, `error`, `warning`,
`info`, `loading`) picks the icon, and a toast with the `id` of an earlier one replaces it.
`toastPromise(promise, { loading, success, error })` follows a promise, and `dismissToast(id)` closes a
toast, or every toast without an id. The toasts of the page are one store, shared by the host and every
module (`useToastStore`, created once with `memoize` of `@fundusstack/platform-sdk/core`).

## Materials

The look is flat and warm: paper-like cream neutrals in light mode, cool
near-black in dark mode, hairlines instead of shadows, near-square corners,
ink-black primary actions, orange for what you act on and chalkboard green for
what you read.
Every surface is one of four flat materials. Use the same utilities when
building product UI:

| Material | Utilities                                                   | Used by                             |
| -------- | ----------------------------------------------------------- | ----------------------------------- |
| Chassis  | `surface-chassis`                                           | Canvas, sidebar                     |
| Panel    | `bg-surface` + `border`; `shadow-popover` / `shadow-dialog` | Cards, dialogs, menus               |
| Well     | `bg-field` / `bg-surface-sunken` + `border`                 | Inputs, tracks, code, table headers |
| Key      | `bg-control` + `border`; `bg-primary` for the main action   | Buttons, toggles, active items      |

Cards that introduce a feature, a product or an option cut their top-right
corner: `notch` utility or `<Card isNotched>`. Drawings beside them are hairline
axonometric outlines with one part in the `data` green.

Only floating panels (menus, popovers, dialogs) cast a shadow. Details:
`rule-t` / `rule-b` (hairline dividers), `label-caps` (monospaced uppercase
labels), `led` with `--led` (square status pixels) and `spectrum` (mint to
chalkboard with one orange step, as hard-edged bands; tokens `--fui-spectrum-1…5`).
An optional grain for the canvas: `--fui-texture: var(--fui-grain)`.

## Language

Every text of the kit itself is an i18next resource in
`src/locales/<language>/ui.json`, in English (`en`) and German (`de`);
components take no translation tables. `UiTranslationProvider` sets the
language for every component below it, a BCP 47 tag (`de`, `de-AT`); a
language the kit does not have, or a page without the provider, gets
English.

The kit has an i18next instance of its own and does not use the host's. The
host and every module share the kit as one strict singleton, but not i18next:
each module bundles its own i18next and brings its own translations (Module
SDK, "A module brings and loads its own translations"). So the kit cannot
reach a module's instance, and relying on the host's would tie every module to
an instance it does not share. The host renders `UiTranslationProvider` once at
its root with the user's language; modules render inside it and get the same
language without doing anything.

A prop remains where a caller needs another text than the kit's: `caption` of
`DataTable`, `placeholder` of `CommandMenu`, `closeLabel` of `DialogContent` and
`SheetContent`, `dismissLabel` of `Alert`, `label`, `copiedLabel` and
`failedLabel` of `CopyButton`, `placeholder`, `searchPlaceholder` and
`emptyText` of `Combobox`, `label` and `listLabel` of `Toaster`, and the
`aria-label` of `Breadcrumb` and `SidebarContent`. Without them the kit's
text in the page's language shows.

Policy 07 § 7.15 (1) applies to every file of the kit except `*.stories.tsx`:
no literal is a JSX text or the value of `aria-label`, `title`, `alt` or
`placeholder`. oxlint's `react/jsx-no-literals` enforces it for JSX text in
every `.tsx` file of the package but the stories (§ 7.16). The example console
in `src/modules/console/` is held to the same rule: its texts are the English
resources `src/modules/console/locales/en/console.json`, read through `useConsoleText()`, and
are not part of the published package.

## Access

Who may do what. Presentational: the product reads the principals and sends
the changes.

- `PrincipalPicker` chooses users, teams or service accounts: one kind at a
  time (`type`), searched by name, with checkboxes. The product passes the
  `candidates` of the open kind and search; `selected` and `excluded` hold
  principals by `principalKey` (`<type>:<id>`), so the choice survives
  switching the kind.
- `AssignmentEditor` lists what is given: the roles or permissions of a
  principal, with a picker for more (`options`, `onAdd`), or the principals
  with a right on something, with `columns` for the right and `actions` for a
  button that opens a dialog with a `PrincipalPicker`. An item with
  `canRemove: false`, e.g. an inherited one, has no remove button.

## URLs

`UrlControl` is the presentational part of a URL field; the data-bound
`UrlField`, which loads the sources, is in `@fundusstack/module-sdk`. Without
`sources` it is a plain URL input. With them, a switch chooses between each
source and "Custom URL": in a source (`sourceId`) the user picks one of its
`addresses`, and the URL is shown read-only with a link to `manageHref`. An
address with `canBeChosen: false` is greyed out. `problem` warns that the
address cannot be chosen any more (`unavailable`) or that its target is gone
(`missing`). Label, help text, error, `required` and `disabled` come from a
surrounding `Field`, and `ref` points to what the user fills in.

## Secrets

The presentational parts of a secret field; the data-bound field that loads
and binds secrets is in `@fundusstack/module-sdk`. None of them ever receives
the value of a stored secret, and none of them calls a server.

- `SecretReference` shows a reference `secret://<path>/<NAME>` as a chip: a
  lock, the folder path in grey, the name in bold, the source
  (`sourceLabel`, "Internal" without it) and a `status` other than `ok`:
  `missing`, `sourceUnavailable`, `noAccess` or `unknown` (with the last two
  only the path shows; `unknown` is for the time until the product knows).
- `SecretControl` is the form control around them: the chosen `reference`, a
  button ("Choose secret", "Change") that opens a popover with its children,
  a picker or a form, and "Remove secret" (`onRemove`) unless it is required.
  It takes label, help text, `required` and `disabled` from a surrounding
  `Field`. `view` names what the popover shows, so the focus moves to the
  first input when a form replaces the picker.
- `SecretPicker` is a command list (cmdk) over one folder at a time. The
  product passes the `entries` of the open `path`, or, while `search` is not
  empty, the secrets it found anywhere, which show as path and name; it
  filters nothing itself. `recent` secrets are on top while the search is
  empty. Enter opens a folder (`onPathChange`) or chooses a secret
  (`onSelect`); Backspace in the empty search and "Parent folder" go up a
  level. `canCreate` offers "Create new secret here" (`onCreate`), and
  `isLoading`, `isSourceUnavailable`, `isSourceRefused` and `error` say why the
  list is empty. A secret or folder
  with `isBindable: false` shows "Not bindable" and can be neither
  chosen nor opened.
- `SecretCreateForm` asks for a name, pre-filled from `suggestedName`, and a
  masked value with a button that shows it. The value keeps its line breaks,
  so a pasted PEM key arrives as it is; the input grows with its lines. Enter
  submits while the value is masked and adds a line while it is shown. On submit it checks both as the
  platform does (a name of `[A-Z_][A-Z0-9_]*`, a value of at most 64 KiB) and
  calls `onSubmit` with `{ name, value }`; `isSubmitting` and `error` show
  the product's progress and failure. Its submit event stays in the form, so
  a form around the field does not submit too.
- `SecretReplaceForm` asks for a new value alone; it starts empty.

```tsx
<SecretPicker
  path={path}
  onPathChange={setPath}
  search={search}
  onSearchChange={setSearch}
  entries={search === "" ? folder.data : results.data}
  recent={recent}
  value={current}
  onSelect={handleSelect}
  canCreate={canWrite}
  onCreate={handleCreate}
  isLoading={folder.isFetching}
/>
```

## Branding

Override the brand colours (or any `--fui-*` token) after the stylesheet. The
accent (`--fui-accent*`, orange) marks what you act on: focus, checked
controls, the active tab, links, selection. The data colour (`--fui-data*`,
chalkboard green) marks what you read: charts, progress, status and
informational badges (`tone="data"`). Primary buttons use the ink
`--fui-primary*` tokens.

```css
:root {
  --fui-accent: #0a7c66;
  --fui-accent-hover: #086a57;
  --fui-accent-subtle: light-dark(#e6f4f1, rgb(10 124 102 / 0.18));
  --fui-accent-fg: light-dark(#086a57, #6fd6bf);
  --fui-ring: rgb(10 124 102 / 0.7);
}
```

Typefaces are tokens too. For example, to set headings in Hanken Grotesk
(`@fontsource-variable/hanken-grotesk`):

```css
:root {
  --font-display: "Hanken Grotesk Variable", ui-sans-serif, system-ui, sans-serif;
}
```

When replacing `--font-sans`, also set `--fui-font-features: normal` to drop
Inter's OpenType features. Monospace weight is tunable with `--fui-mono-weight`.

## Development

```bash
pnpm storybook                                   # http://localhost:6006
pnpm --filter @fundusstack/ui test               # package tests (Vitest)
pnpm test:modules --filter=@fundusstack/ui       # module tests (Playwright against the built Storybook)
```

The Storybook toolbar switches theme, language (English, German) and the heading face (candidates: Geist,
Hanken Grotesk, Schibsted Grotesk, Inter). "Examples / Gateway console" is a small
navigable app and "Foundations / Type specimen" shows every text style, for
judging both on realistic content.

The folders of `src/` follow policy 07 § 7.2: the kit's components (layouts
such as `AppShell` and `Page` included) are in `components/`, its hooks,
interfaces, services and constants in folders of those names. Code of one
domain is in `modules/<domain>/`: `login` holds the `LoginScreen` and its
sign-in methods, `secrets` the secret components, `access` the principal picker and the assignment editor, `console` the example console and `foundations` the pages
about tokens, materials and type, with the introduction next to them. Only
`src/index.ts` decides what the package exports; `console` and
`foundations` are shown in Storybook only.

Every exported component has stories in the `*.stories.tsx` next to the file
that defines it; `test/stories.test.ts` fails for one without. A story in
German sets `globals: { language: "de" }`. A story whose component reports
to its host takes the callback as an arg of `fn()` from `storybook/test`, so a
module test can read its calls.

The tests are in `test/` (policy 06):

- **Module tests** (`*.spec.ts`, Playwright) open the stories of the built
  Storybook in Chromium. `stories.spec.ts` opens every story and fails on an
  error or an axe violation, colour contrast included, so a new story is also
  a new accessibility test. The others test the behaviour of the components
  as a user drives them, e.g. `loginScreen.spec.ts` every step of the
  `LoginScreen` and `german.spec.ts` the kit's texts in German.
- **Package tests** (`*.test.ts`, Vitest) import `@fundusstack/ui` by name and
  call its exports that are not components: `cn`, `toast`, the variants, the
  completeness of the translations.

Adding a component: keep it presentational, accept `className`, take its own
texts from `useUiTranslation()` with keys in `src/locales/en/ui.json` and
`src/locales/de/ui.json`, write stories for its states, export it from
`src/index.ts` and add it to the table above.
