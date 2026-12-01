---
"@funduslabs/platform-sdk": minor
---

Add the organisation resources `users`, `teams` (with members), `serviceAccounts`, `applications`, `licenses`, `permissions` and `roles` (with assignees), read-only, with filters, page iterators and single pages; the browser transport `moduleFetch(usePlatform().fetch)`; and TanStack Query hooks in `@funduslabs/platform-sdk/react` whose query keys are scoped to the tenant. `PlatformTransport` is now the union of `CredentialTransport` (server) and `ModuleFetchTransport` (browser).
