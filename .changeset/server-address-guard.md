---
"@funduslabs/server": minor
---

Add `createAddressGuard`, `alwaysForbiddenNetworks` and `resolveHostAddresses`: outbound connections checked against server-side request forgery on the exact address dialled (a checked DNS lookup and checked `http`/`https` agents), refusing link-local with the cloud metadata endpoints, loopback and the unspecified addresses always, and the product's own forbidden addresses or networks. Private networks are not refused.
