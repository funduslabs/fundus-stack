---
"@fundusstack/ui": major
"@fundusstack/app-platform": patch
---

Every file of the kit has one export, named like the file, and names follow policy 07 § 7.6.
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
