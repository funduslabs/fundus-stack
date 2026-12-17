---
"@fundusstack/app-platform": patch
---

The host's shared code follows the folder layout and code style of policy 07: bootstrap, layout, command menu, JSON:API helpers and texts move to `components/`, `hooks/`, `providers/`, `services/`, `interfaces/`, `constants/` and `locales/`. Signing out runs as a TanStack Query mutation, and a failed start is reported with `reportError` instead of `console.error`.
