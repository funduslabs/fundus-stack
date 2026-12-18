---
"@fundusstack/secrets": minor
"@fundusstack/secrets-vault": patch
"@fundusstack/secrets-azure-key-vault": patch
"@fundusstack/pseudonymization": patch
"@fundusstack/service-platform": patch
---

Breaking for `@fundusstack/secrets`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`ISecretProvider`, `IResolvedSecret`, `IDataKeys`, `IOAuthTarget`, …); the arguments of a function are `I<Function>Args` (`DataKeysInput` → `ICreateDataKeysArgs`, …), and arguments several functions share have names of their own (`GrantInput` → `IGrantCall`, `DecryptSecretInput` → `IDecryptSecret`). Booleans: `ResolvedSecret.lease.renewable` → `isRenewable`, `RevokeGrantResult.revoked` → `isRevoked`, `OAuthTarget.issParameterSupported` → `isIssParameterSupported`, `allowLoopback` → `isLoopbackAllowed`. The OAuth `state` stores `isIssRequired` instead of `isr`, so an authorization started before the upgrade must be started again. `SecretError` and `KeyManagementError` are interfaces extending `IError`. The other packages and the platform follow the renames.
