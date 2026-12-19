---
"@fundusstack/secrets": minor
---

Breaking: secret references are resolved only through the secret provider contract (`createSecretProviderClient`).
Removed: `createSecretResolver`, `ISecretProvider`, `IAnySecretProvider` and `ISecretScheme`; the `azkv://` scheme
and `IAzureKeyVaultSecretReference`; and `version`, `expiresAt` and `lease` of `IResolvedSecret`, which now holds only
`value`. `IVaultSecretReference` is now `ISecretReference`, and `parseSecretReference`, `formatSecretReference` and
`secretReferenceSchema` accept only `vault://<mount>/<path>[?version=<n>]#<field>`.
