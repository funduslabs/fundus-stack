---
"@funduslabs/platform-sdk": minor
---

Add the organisation resources `users`, `teams` (with members), `serviceAccounts`, `applications`, `licenses`, `permissions` and `roles` (with assignees), read-only, with filters, page iterators, single pages and abort signals; the browser transport `moduleFetch(usePlatform().fetch)`, limited to the page's own origin (`createPlatformClient` now takes a `ClientTransport`); and TanStack Query hooks in `@funduslabs/platform-sdk/react` whose query keys are scoped to the tenant and the principal. List iterators now fail on a malformed next link or a repeated cursor instead of stopping silently.
