---
"@fundusstack/app-platform": patch
---

The sign-in, consent and invitation screens live in the identity domain (`src/modules/identity/`) and follow policy 07: one export per file, their texts in the domain's locales, and every request in a TanStack Query hook under a query client of their own. `src/index.tsx` renders a screen without the console itself and hands `startHost` the sign-in for a missing session as a callback, so the shared code imports no domain.
