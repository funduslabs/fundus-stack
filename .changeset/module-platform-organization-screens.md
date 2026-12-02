---
"@funduslabs/module-platform": minor
---

Organisation screens in the host (ADR G-0011 §9): the users of the organisation with search, status filter and sorting; inviting by email, resending and revoking invitations; one user's profile with deactivating, reactivating and deleting (GDPR erasure), and their authenticator apps (reset), sessions and personal access tokens (end); and the organisation's settings (name, default language, authenticator app required). English and German. Controls follow the user's tenant-wide permissions; the platform API decides. The host's pages get `fetch` from `useHost()` and the hooks of `@funduslabs/platform-sdk/react`.
