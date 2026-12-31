---
"@fundusstack/platform-sdk": minor
"@fundusstack/server-sdk": patch
"@fundusstack/service-platform": minor
"@fundusstack/service-proxy": minor
---

A service of the installation can register the address of a server outside the installation without a certificate authority, for a server with a certificate of a public one, and it can block an address (`isBlocked` of `address-certificate-authorities`). The proxy then refuses every call of the organisation to it with the new error `outbound_address_blocked`. The addresses of a product that the organisation disabled count as blocked until it is enabled again.
