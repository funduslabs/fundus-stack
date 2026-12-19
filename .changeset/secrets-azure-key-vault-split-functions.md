---
"@fundusstack/secrets-azure-key-vault": patch
---

`createAzureKeyVaultSecretProvider` and `requestEntraToken` are split into smaller functions (the token wait, the Key Vault GET, the secret read and its checks; the managed identity and client credential logins), and the type assertions are gone (07 Code style § 7.7 (5), § 7.9 (1)). The API and its behaviour do not change.
