---
"@fundusstack/platform-sdk": minor
---

`identityProviders` reads, creates, changes and deletes the organization's OIDC identity providers
(`/identity-providers`), with `useIdentityProviders` and `useIdentityProvider` for React. The client secret is
write-only: `create` and `update` send it, and no answer contains it, only `clientSecretUpdatedAt`.
