# @funduslabs/ui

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
