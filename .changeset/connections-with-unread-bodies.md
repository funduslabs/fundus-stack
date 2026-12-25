---
"@fundusstack/service-gateway": patch
---

The gateway no longer reuses a connection to a service that may not have read the whole request body, such as after a `413`.
The next request on it, which may be somebody else's, waited for seconds and failed with `502`. The gateway also discards the
rest of such a body from the client, whose connection had the same fault.
