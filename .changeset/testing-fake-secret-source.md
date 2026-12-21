---
"@fundusstack/testing": minor
---

`startFakeSecretSource` plays a secret source of the contract `secretSource.v1.json` of `@fundusstack/secrets`, with fixed secrets in memory by tenant and full path (`{ [tenantId]: { "/payments/db/DB_PASSWORD": "…" } }`): `GET /status`, `GET /secret-entries` with cursor pagination and `POST /secret-resolutions` with a result per entry. It accepts a JWT with `aud` its `url`, a `tenantId` and an `exp` at most 60 seconds ahead, records every resolved entry in `resolutions`, and has `setSecret`, `removeSecret` and `setAvailable`. It also serves as a reference for people who build a source.

Breaking: `startFakeSecretProvider`, `IFakeSecretProvider` and `IStartFakeSecretProviderArgs` are removed. `IRemoveSecretArgs` and `IFakeSecretResolution` name a `path` and a `name` instead of a `reference`; `setSecret` takes `ISetSecretArgs` with a `value`. The fake platform no longer issues a JWT for the audience `secret-provider`.
