# @funduslabs/secrets

## 0.3.1

### Patch Changes

- 45b4c15: README: link the Azure Key Vault provider `@funduslabs/secrets-azure-key-vault` next to the Vault provider.

## 0.3.0

### Minor Changes

- db9e013: Add `createOAuthConnectionClient`: OAuth per person to a target system. It covers discovery (RFC 9728, RFC 8414), Dynamic Client Registration (RFC 7591) or a pre-registered client with a secret reference, the authorization code flow with S256 PKCE, a single-use `state` bound to tenant, person and browser session, and the resource indicator (RFC 8707). Refresh with rotation, `invalid_grant` detection and revocation (RFC 7009) are included. Tokens come back encrypted with the key ring.

### Patch Changes

- 3538908: The README lists every export of the package, its types included.
- Updated dependencies [3538908]
  - @funduslabs/core@0.1.1

## 0.2.0

### Minor Changes

- 13d6446: Vault references may pin a KV v2 version: `vault://<mount>/<path>?version=<n>#<field>` (`VaultSecretReference.version`). References without a version are unchanged.

## 0.1.0

### Minor Changes

- 2445d37: Add `@funduslabs/secrets`: a key ring from `fundus.config.yaml` (`keyRingSchema`, `createKeyRing`, `generateDataKey`), `encryptSecret`/`decryptSecret` with AES-256-GCM, a key id and associated data that binds a ciphertext to its tenant and row, rotation with `needsReEncryption` and `reEncryptSecret`, `vault://` and `azkv://` secret references (`parseSecretReference`, `formatSecretReference`, `secretReferenceSchema`), the `SecretProvider` interface with `createSecretResolver`, and `redactSecrets` for logs.

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
