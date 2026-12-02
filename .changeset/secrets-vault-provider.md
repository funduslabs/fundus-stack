---
"@funduslabs/secrets-vault": minor
---

Add `@funduslabs/secrets-vault`, the HashiCorp Vault `SecretProvider` over Vault's HTTP API: `vaultConfigSchema` for `fundus.config.yaml` (token, AppRole or Kubernetes auth with credentials by reference, allowed tenants, mount allowlist with `kv`/`dynamic` kinds and `{tenantId}` path prefixes, `cacheTtl`, `timeout`, `maxLeases`), and `createVaultSecretProvider` that resolves KV v2 references (current or pinned version, short in-memory cache) and dynamic secrets with their lease, plus `readDynamicSecret`, `renewLease` and `revokeLease`. Lease renewals and revocations are bound to the tenant the lease was issued to. Errors are `FundusError`s without secret values.
