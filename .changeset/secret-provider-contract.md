---
"@funduslabs/secrets": minor
---

Secret provider: the HTTP contract through which a service reads a secret of a
customer (`openapi/secretProvider.v1.json`), its client
`createSecretProviderClient`, which is a `SecretResolver` and refuses every
reference without a configured address, and `secretProviderSchema` for that
setting.
