---
"@funduslabs/secrets": minor
---

Add `@funduslabs/secrets`: a key ring from `fundus.config.yaml` (`keyRingSchema`, `createKeyRing`, `generateDataKey`), `encryptSecret`/`decryptSecret` with AES-256-GCM, a key id and associated data that binds a ciphertext to its tenant and row, rotation with `needsReEncryption` and `reEncryptSecret`, `vault://` and `azkv://` secret references (`parseSecretReference`, `formatSecretReference`, `secretReferenceSchema`), the `SecretProvider` interface with `createSecretResolver`, and `redactSecrets` for logs.
