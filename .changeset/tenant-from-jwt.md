---
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
---

`service-platform` takes the tenant of every operation that takes only a platform JWT from that JWT, whatever the host
(`FUN-168`, part B). A JWT without `tenantId` is an operator's. Only the public operations and those of the
authorisation server, the host page and the module files take it from the stored address of the host. The admission of
a product call and the lookups `modules` and `customer-services` take it from the JWT too. `servesServers`,
`resolveHostTenant` and `hostTenantOf` are gone, and so is the `servers` input of `operationMiddleware`: which
operations an address reaches is decided by `service-gateway`, from the `servers` of the API document.
`service-gateway` refuses a bearer JWT whose `tenantId` does not belong to the address (`401`).
