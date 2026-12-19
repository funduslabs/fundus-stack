---
"@fundusstack/secrets-vault": patch
---

`createVaultSecretProvider` is split into one function per operation (resolve, KV read, issue, renew, revoke), and the type assertion in the Vault client is gone (07 Code style § 7.7 (5), § 7.9 (1)). The API and its behaviour do not change.
