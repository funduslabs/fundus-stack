---
"@fundusstack/app-platform": patch
---

The screens of roles, permissions and assignments, and the access sections of teams and service accounts, live in the access domain (`src/modules/access/`) and follow policy 07: one export per file, their texts in the domain's locales, and every request in a TanStack Query hook of the domain. The routes fill the access slots of the team and service account pages from it, and the `If-Match` helper is shared.
