---
"@fundusstack/secrets": minor
---

The OAuth connection client works with the data key of a tenant: make one
client per tenant with `keyRing: await dataKeys.keyRingOf(tenantId)`. New:

- `previousKeyRings` in the configuration: key rings that only decrypt, such
  as the installation's key ring that encrypted tokens before data keys.
- `reEncryptGrant` and `reEncryptClientSecret` move stored tokens and client
  secrets to the active key with the same binding, and return the same object
  when there is nothing to move.
- `encryptClientSecret` stores the secret of a pre-registered client
  encrypted instead of as a secret reference, bound to its tenant, issuer and
  client id.

Nothing changes for a client without `previousKeyRings`.
