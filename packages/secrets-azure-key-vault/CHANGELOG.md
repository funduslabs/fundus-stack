# @fundusstack/secrets-azure-key-vault

## 0.1.1

### Patch Changes

- Updated dependencies [1681358]
- Updated dependencies [a94faa9]
- Updated dependencies [edb8908]
- Updated dependencies [9624b2d]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0
  - @funduslabs/secrets@0.4.0
  - @funduslabs/config@0.1.2

## 0.1.0

### Minor Changes

- af3a9e4: Add `@funduslabs/secrets-azure-key-vault`, the Azure Key Vault `SecretProvider` over Key Vault's REST API: `azureKeyVaultConfigSchema` for `fundus.config.yaml` (cloud, Microsoft Entra auth by workload identity, managed identity, client secret or client certificate with credentials by reference, allowed vaults with their tenants and `{tenantId}--` secret prefixes, `cacheTtl`, `timeout`), and `createAzureKeyVaultSecretProvider` that resolves `azkv://` references (current or pinned version, short in-memory cache that never outlives the secret's expiry). Disabled, expired and certificate-backed secrets are refused. Errors are `FundusError`s without secret values or Azure's error text.

### Patch Changes

- Updated dependencies [45b4c15]
  - @funduslabs/secrets@0.3.1
