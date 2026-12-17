---
"@fundusstack/app-platform": patch
---

The organization settings live in the tenancy domain (`src/modules/tenancy/`) and follow policy 07: one export per file, their texts in the domain's locales, and the read and the save, with `If-Match`, in TanStack Query hooks. The home, not-found and startup pages are shared components in `src/components/`, and `src/pages/` is gone. The permission to manage the organization is a shared constant.
