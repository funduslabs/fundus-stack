---
"@fundusstack/ui": major
"@fundusstack/app-platform": patch
---

No file of the kit has more than 200 lines (policy 07 § 7.3 (8)), and `components/` holds only
components (§ 7.3 (10)). `CommandDialog`, `DataTableToolbar`, the submenu parts of `DropdownMenu` and
`ContextMenu` and the drawer of `AppShell` have files of their own; `useCommandMenuShortcut`,
`commandMenuShortcutKeys` and the props of `CommandMenuTrigger` move to `hooks/`, `services/` and
`interfaces/`. The stories added since follow § 7.6 (5), and every exported component has a story
next to its file.

Breaking: `CommandMenuTriggerProps` is `ICommandMenuTriggerProps`. The other exports keep their names.
