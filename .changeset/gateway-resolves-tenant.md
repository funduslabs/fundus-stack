---
"@fundusstack/service-gateway": minor
"@fundusstack/service-platform": minor
---

`service-gateway` resolves the tenant of every request by its stored address (`FUN-168`, part A). It asks
`service-platform` with the new lookup `X-Fundus-Lookup: address` and keeps the answer for `durations.tenantCache`
(5 s). A host that is no address answers `404` with the body of an unknown path. The address of a suspended tenant
answers `403`: the new error code `tenant_suspended` below `/api/`, a page that asks people to contact us everywhere
else. The operator address reaches only the operations for operators, and the address of a tenant none that only the
operator address serves. A product or customer service that is not enabled now answers exactly like an unknown path
(`No operation has the path …`).
