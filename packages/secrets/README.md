# @funduslabs/secrets

Secrets and credentials of every Fundus deployable (ADR G-0011 §3.3): stored
secrets are encrypted with a key ring, external secrets are kept only as
references and resolved at runtime, and logs never show a secret
([ADR 0015](../../docs/decisions/0015-stored-secrets-and-secret-references.md)).

| Export                  | Purpose                                                                                                                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `keyRingSchema`         | zod schema of a key ring in `fundus.config.yaml` (`active`, `keys`); parses to a `KeyRing`                                                                                                                |
| `createKeyRing`         | The same from code; `FundusError` `invalid_config` for a bad key id, key or active key                                                                                                                    |
| `generateDataKey`       | A new data key: base64 of 32 random bytes (like `openssl rand -base64 32`)                                                                                                                                |
| `encryptSecret`         | `encryptSecret({ keyRing, plaintext, associatedData })` → `v1.<keyId>.<iv>.<tag>.<ciphertext>`                                                                                                            |
| `decryptSecret`         | `decryptSecret({ keyRing, ciphertext, associatedData })`; `encryption_key_unknown`, `secret_decryption_failed`                                                                                            |
| `needsReEncryption`     | Whether a ciphertext uses a key other than the active one                                                                                                                                                 |
| `reEncryptSecret`       | Rotation step: re-encrypts with the active key, returns an up-to-date ciphertext unchanged                                                                                                                |
| `parseSecretReference`  | `vault://<mount>/<path>[?version=<n>]#<field>` and `azkv://<vault>/<secret>[/<version>]`; `undefined` for anything else                                                                                   |
| `formatSecretReference` | A `SecretReference` back to its text                                                                                                                                                                      |
| `secretReferenceSchema` | zod schema for a reference in configuration or API input                                                                                                                                                  |
| `SecretProvider`        | Interface a store implements: `scheme` and `resolve(reference, { tenantId })` → value, version, expiry, lease                                                                                             |
| `createSecretResolver`  | Picks the provider by scheme; `invalid_secret_reference`, `secret_provider_missing`                                                                                                                       |
| `redactSecrets`         | Copy of a log value without secrets: fields with secret names and known secret values become `[REDACTED]`                                                                                                 |
| Types                   | `KeyRing`, `KeyRingConfig`, `AssociatedData`, `SecretReference` (`VaultSecretReference`, `AzureKeyVaultSecretReference`), `SecretScheme`, `ResolvedSecret`, `SecretResolver`, `AnySecretProvider`, inputs |

## Key ring and encryption

```yaml
platform:
  mfa:
    encryptionKeys:
      active: k2
      keys:
        k2: ${env:MFA_ENCRYPTION_KEY_K2}
        k1: ${file:/run/secrets/mfa-encryption-key-k1}
```

```ts
const schema = z.object({ mfa: z.object({ encryptionKeys: keyRingSchema }) });
const config = loadFundusConfig({ schema, section: "platform" });

const associatedData = { tenantId, record: "identity_mfa_factor", id: factorId };
const stored = encryptSecret({ keyRing: config.mfa.encryptionKeys, plaintext: secret, associatedData });
const secret = decryptSecret({ keyRing: config.mfa.encryptionKeys, ciphertext: stored, associatedData });
```

- **AES-256-GCM** with a random 96-bit IV per encryption. The version and
  the key id are authenticated too.
- **Associated data is required.** Bind every ciphertext at least to its
  tenant and row (`tenantId`, table, id). It is not stored; decryption with
  other values fails, so a ciphertext copied to another tenant or row is
  useless.
- **Key material is not reachable** from a `KeyRing`: logging or serialising
  it shows only the key ids.

### Rotating a key without downtime

1. Generate a new key (`generateDataKey`) and add it to `keys` on every
   replica, keeping `active` as it is. Never reuse key bytes under a new id.
2. Once every replica has it, set `active` to the new key. New secrets use
   it; old ones still decrypt.
3. Once every replica runs with the new `active` key, re-encrypt stored
   secrets: for each row `needsReEncryption` finds, call `reEncryptSecret`
   and write the result only if the row still holds the ciphertext you read
   (row lock or `WHERE secret = <old>`), so a concurrent change wins.
4. Remove the old key once no ciphertext names it.

Rotate a key long before it has encrypted 2³² values (random IVs).

## Secret references

Configuration and records hold references, never values. A `SecretProvider`
per scheme resolves them at runtime (Vault and Azure Key Vault providers are
separate modules, e.g. [`@funduslabs/secrets-vault`](../secrets-vault/README.md)).
A Vault reference may pin a KV v2 version: `vault://secret/mcp/github?version=3#token`.

```ts
const resolver = createSecretResolver([vaultProvider, azureKeyVaultProvider]);
const { value, expiresAt, lease } = await resolver.resolve("vault://secret/mcp/github#token", { tenantId });
```

Providers get the `tenantId` so they can use the tenant's credentials and
refuse references outside what the tenant may read. `expiresAt` and `lease`
tell the caller when to resolve or renew again.

## Redaction

```ts
logger.info("upstream call failed", redactSecrets({ url, headers, error: message }, { secrets: [token] }));
```

Fields whose names end in `password`, `passphrase`, `secret`, `token`,
`apiKey`, `authorization`, `cookie`, `privateKey`, `credential(s)`,
`encryptionKey(s)` or `presharedKey` are hidden, at any depth. Errors and
other objects come back as plain data, binary data as `[REDACTED]`. References
(`secretReference`) stay readable.
