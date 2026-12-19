---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

`service-platform` reads the manifests of the customer services of every tenant. A background worker fetches
`<url>/.well-known/fundus-manifest` through the gateway's way out, with the tenant's client certificate and the
registered authority, right after a registration or a change of URL or authority and then every
`durations.manifestRefresh`. Readings run concurrently, so a slow or failing service delays neither the others nor
the start. A manifest must name the registered slug, accept the platform's version and declare no SpiceDB schema.
The last valid one is stored per tenant and service, and its permissions appear in that tenant's role management only.
A permission a newer manifest drops leaves the tenant's roles and assignments. `customer-services` resources gain the
read-only attributes `manifestState` (`pending`, `valid`, `invalid`, `unreachable`), `manifestReason` and
`manifestFetchedAt`, also in the `platform-sdk` types. A service that has never had a valid manifest stays off: the
gateway answers `404` for it. When a newer manifest is invalid or cannot be fetched, the last valid one stays in use.
The `ETag` of a customer service leaves these attributes out, so a reading between a `GET` and a `PATCH` does not
cause `412`.
