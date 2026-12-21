---
"@fundusstack/secrets": minor
---

The contract of secret sources replaces the secret provider. `openapi/secretSource.v1.json` (exported as `@fundusstack/secrets/secretSource.v1.json`) is the open contract through which the platform reads secrets from a customer's system: `GET /status`, `GET /secret-entries?filter[path]=…` with cursor pagination, and `POST /secret-resolutions` for up to 100 `{ path, name }` with a result per entry in `meta.secret`. Every call carries a JWT of the platform with the URL of the source as `aud`, a `tenantId` and an `exp` of at most 60 seconds.

- `createSecretSourceClient` is its typed client for `service-platform`: `status`, `listSecretEntries` and `resolve` (in batches of 100), with `secretSourceUrlSchema` and `isInternalAddress` for the URL (HTTPS, or HTTP inside the cluster), `SECRET_SOURCE_CONTRACT_VERSION` and `SECRET_RESOLUTION_BATCH_SIZE`.
- `parseSecretUri`, `formatSecretUri`, `secretUriSchema` and `ISecretUri` handle the references products store, `secret://<folder>/<NAME>`; `isSecretName` and `isSecretPath` check names and paths.
- `ISecretResolver` resolves `secret://` references; the `clientSecret.reference` of a pre-registered OAuth client is one.

Breaking: removed are `secretProvider.v1.json`, `createSecretProviderClient`, `secretProviderSchema`, `SECRET_PROVIDER_AUDIENCE`, `ISecretProviderClientConfig`, `ISecretProviderFetch`, `ISecretProviderFetchInit` and `ISecretProviderTokenRequest`, and the `vault://` references: `parseSecretReference`, `formatSecretReference`, `secretReferenceSchema` and `ISecretReference`.
