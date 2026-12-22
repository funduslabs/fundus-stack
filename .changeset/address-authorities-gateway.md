---
"@fundusstack/service-gateway": minor
---

The way out and the module proxy check the certificate of a server against the certificate authority a service registered for its origin (scheme, host and port) in the organization, instead of the public authorities (FUN-350). Certificate and host name are always checked, the client certificate of the organization is presented and the address guard applies as before; a call that names a customer service keeps the authority of that registration. The gateway caches the lookup in Valkey for a minute, and a change counts from the next call on. While `service-platform` does not answer the lookup, a call to an `https:` address is `502`.
