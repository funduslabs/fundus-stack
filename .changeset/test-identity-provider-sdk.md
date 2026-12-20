---
"@fundusstack/platform-sdk": minor
---

Add `identityProviders.test(id)` (`POST /identity-providers/{id}/test`), the `IIdentityProviderTest` type and the `useTestIdentityProvider` hook. The result lists each check of the provider (discovery, issuer, endpoints, signing keys), whether it passed and why not.
