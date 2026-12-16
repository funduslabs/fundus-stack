---
"@fundusstack/secrets": minor
---

Breaking: every function that can fail returns an `IResult` (a `Promise` of one when asynchronous) instead of throwing
a `FundusError`: `createKeyRing`, `encryptSecret`, `decryptSecret`, `needsReEncryption`, `reEncryptSecret`,
`createKeyManagement`, `createFileKeyManagement`, `createTransitKeyManagement`, `createSecretResolver`,
`createSecretProviderClient` and `createOAuthConnectionClient`. So do the methods of `KeyManagement`, of `DataKeys`
(`keyRingOf`, `rotate`, `rewrap`; `remove` is unchanged), of `SecretResolver` and of `OAuthConnectionClient` (also the new `encryptClientSecret`, `reEncryptGrant` and
`reEncryptClientSecret`); an own
`KeyManagement` must return results too. A `SecretProvider`'s `resolve` may still reject: `createSecretResolver`
turns that into an error with the provider's code. What an error held in `details` (the OAuth error code, the origin
of a refused URL) is now its `cause`, and `encryption_key_unknown` names the key id only in its `detail`.
