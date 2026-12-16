---
"@fundusstack/service-gateway": minor
---

The gateway forwards `/api/x-<name>/…` to the customer service of the tenant over mutual TLS, with a client
certificate of the tenant's own authority whose key never leaves the replica, renewed after two thirds of its life, and
with connections pooled per tenant. It answers `404` to `/_internal/…` from clients.
