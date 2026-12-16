---
"@fundusstack/service-gateway": minor
---

Customer services pass the address guard of the way out (FUN-293): a customer service registered at a loopback,
metadata, cluster or blocked address, or at a name that resolves to one when the gateway connects, answers `502`
`bad_gateway`, and no connection is opened. Every agent for a server of a tenant is guarded, so later connections, such
as customer modules, are too. Customer services now need `gateway.wayOut` besides `gateway.tls`, whose networks they
must not reach; without it a call to one is `502`. The Compose setup sets both.
