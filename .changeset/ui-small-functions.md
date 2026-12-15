---
"@fundusstack/ui": patch
---

The components follow policy 07 § 7.9 and § 7.6 (5): no function is longer than 40 lines or more
complex than 10, and every handler passed to an `on<Event>` prop is a named `handle<Event>` function.
Long components are split into parts (`DataTable` into its head cells, body and rows, `Sidebar` into
`SidebarStack`, `SidebarGroup` and `SidebarItem` files, the `AppShell` drawer, `Combobox`,
`CommandMenu`, `Field`, `DataTableFilter`, `Pagination`), with their logic in hooks and services. The
components look and behave as before; the exports do not change.
