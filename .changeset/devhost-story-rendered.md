---
"@fundusstack/module-sdk": patch
---

The `DevHost` stories wait in their `play` until the development host has rendered its heading and `main` landmark, so
the accessibility check in Storybook and in module tests no longer runs on the loading state.
