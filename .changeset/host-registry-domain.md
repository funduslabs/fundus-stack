---
"@fundusstack/app-platform": patch
---

The products page, the organization's applications, "My applications" and the certificate authority live in the registry domain (`src/modules/registry/`) next to the customer services, and follow policy 07: one export per file, their texts in the domain's locales, and every request in a TanStack Query hook. `src/modules/trust/` folds into the registry, the page of a module that cannot be shown moves to the shared components, and the permissions to manage applications and services are shared constants.
