---
"@fundusstack/service-gateway": patch
---

Split the long and complex functions of forwarding, credential exchange, admission, the tenant transport, the address book and the access log, and replace the type assertions with zod schemas, type guards and a typed request context. No change to behaviour.
