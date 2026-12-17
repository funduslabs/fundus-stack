---
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
---

The admission of a call to a product or customer service and the lookups of the gateway read no cookie and no opaque
token any more (policy § 9.5 (3), `FUN-189`). `service-gateway` gets the receiver's JWT by token exchange, which now
takes an OAuth access token too (only for the product of its grant) and a customer service of the tenant as
`audience`, and sends the admission and the lookups that JWT alone. The admission verifies it, no longer mints a JWT,
and limits per caller instead of per credential; a product the tenant has not enabled is still `404`.
