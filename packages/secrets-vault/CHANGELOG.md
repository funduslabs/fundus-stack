# @fundusstack/secrets-vault

## 0.1.2

### Patch Changes

- Updated dependencies [1681358]
- Updated dependencies [a94faa9]
- Updated dependencies [edb8908]
- Updated dependencies [9624b2d]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0
  - @funduslabs/secrets@0.4.0
  - @funduslabs/config@0.1.2

## 0.1.1

### Patch Changes

- Updated dependencies [3538908]
- Updated dependencies [db9e013]
  - @funduslabs/config@0.1.1
  - @funduslabs/core@0.1.1
  - @funduslabs/secrets@0.3.0

## 0.1.0

### Minor Changes

- 13d6446: Add `@funduslabs/secrets-vault`, the HashiCorp Vault `SecretProvider` over Vault's HTTP API: `vaultConfigSchema` for `fundus.config.yaml` (token, AppRole or Kubernetes auth with credentials by reference, allowed tenants, mount allowlist with `kv`/`dynamic` kinds and `{tenantId}` path prefixes, `cacheTtl`, `timeout`, `maxLeases`), and `createVaultSecretProvider` that resolves KV v2 references (current or pinned version, short in-memory cache) and dynamic secrets with their lease, plus `readDynamicSecret`, `renewLease` and `revokeLease`. Lease renewals and revocations are bound to the tenant the lease was issued to. Errors are `FundusError`s without secret values.

### Patch Changes

- Updated dependencies [13d6446]
  - @funduslabs/secrets@0.2.0
