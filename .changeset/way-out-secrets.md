---
"@fundusstack/secrets": minor
---

`createOAuthConnectionClient` takes `wayOut`: with it every call to a target leaves through `service-gateway`, the
service connects to no URL a tenant entered, and the gateway decides which addresses are reached, private ones
included. Without it nothing changes.
