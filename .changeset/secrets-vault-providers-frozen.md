---
"@fundusstack/secrets-vault": minor
"@fundusstack/secrets-azure-key-vault": minor
---

Breaking: deprecated and frozen until removal; use the secret provider contract of `@fundusstack/secrets`
(`createSecretProviderClient`) instead. The providers no longer implement `ISecretProvider` of `@fundusstack/secrets`,
which is removed: call their `resolve` directly. `secrets-vault` exports what `resolve` returns as
`VaultResolvedSecret`; `secrets-azure-key-vault` exports `AzureKeyVaultSecretProvider` and
`AzureKeyVaultSecretReference`, and its `resolve` also takes the reference as text.
