---
"@fundusstack/ui": minor
"@fundusstack/app-platform": patch
---

**Breaking:** the UI kit translates its own texts with i18next. They are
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
