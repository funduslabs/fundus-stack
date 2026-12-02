---
"@funduslabs/secrets-azure-key-vault": minor
---

Add `@funduslabs/secrets-azure-key-vault`, the Azure Key Vault `SecretProvider` over Key Vault's REST API: `azureKeyVaultConfigSchema` for `fundus.config.yaml` (cloud, Microsoft Entra auth by workload identity, managed identity, client secret or client certificate with credentials by reference, allowed vaults with their tenants and `{tenantId}--` secret prefixes, `cacheTtl`, `timeout`), and `createAzureKeyVaultSecretProvider` that resolves `azkv://` references (current or pinned version, short in-memory cache that never outlives the secret's expiry). Disabled, expired and certificate-backed secrets are refused. Errors are `FundusError`s without secret values or Azure's error text.
