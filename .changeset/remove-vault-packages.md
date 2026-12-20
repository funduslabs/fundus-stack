---
"@fundusstack/core": minor
"@fundusstack/secrets": patch
---

Breaking for `@fundusstack/core`: the error code `secret_lease_invalid` is gone. Its only user, the deprecated `@fundusstack/secrets-vault`, is removed together with `@fundusstack/secrets-azure-key-vault`; both are no longer published. Resolve secret references through the secret provider contract (`createSecretProviderClient` of `@fundusstack/secrets`). The description of `@fundusstack/secrets` names that client instead of the removed `SecretProvider` interface.
