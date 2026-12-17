---
"@fundusstack/app-platform": patch
---

The screens of users, invitations, teams and service accounts live in the directory domain (`src/modules/directory/`) and follow policy 07: one export per file, their texts in the domain's locales, and every request in a TanStack Query hook of the domain. The team and service account pages take their access section as a slot that the route fills, and the principal picker and link are shared components.
