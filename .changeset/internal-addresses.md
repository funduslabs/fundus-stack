---
"@fundusstack/platform-sdk": minor
"@fundusstack/service-platform": minor
---

Services call the platform at its internal address instead of a tenant's public address (note "Tenancy", section
Addressing). `platform.internalAddress` (`host:port`, only with `platform.http.tls`) names that address; there the
platform takes the tenant from the verified JWT, never from `Host`: the JWT's `tenantId` must name an active tenant and
its `iss` must be that tenant's issuer, else `401`, as for a JWT without `tenantId` and for every other credential. A
public operation of the operator address (the token endpoint) answers there without a tenant; every other operation is
`404`. `platform.publicScheme` (`https` by default) is the scheme of the tenants' issuers on that address.

`createServiceCredentials` and `createPlatformClient` of `platform-sdk` take `internalUrl`: the token requests and every
call go to that `https` origin, with a `fetch` that presents the service's client certificate; a credential is still
sent only when its issuer is a tenant of `platformUrl`.

The chart sets `internalAddress` to `<fullname>:<service.port>` with `mtls.enabled`. The Compose setup sets
`internalAddress: platform:3000` and `publicScheme: http`.
