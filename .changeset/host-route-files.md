---
"@fundusstack/app-platform": patch
---

Every route of the host is a file of its own in `src/routes/` (policy 07 § 7.5): the root, the layout, each host page and the page not found are module-level routes, and the factories of the modules' `/<slug>` routes live there too. The tree is assembled and the router created in `services/`, the sidebar entries are data in `constants/HOST_NAVIGATION.ts`, and the layout gets the notifications through a slot instead of importing them.
