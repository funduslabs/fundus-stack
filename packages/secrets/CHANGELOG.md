# @funduslabs/secrets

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
