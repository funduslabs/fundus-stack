---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

The registry reads a product's manifest only at `<origin>/.well-known/fundus-manifest`; the earlier
`<origin>/fundus-manifest.json` is no longer asked. A manifest with a member of the earlier format, such as
`eventPrefix` or `apiRoutes`, makes the product `incompatible`, and event prefixes are no longer claimed.
`GET /organization/products` no longer returns `module`, `navigation`, `commands` and `slotFills`: the host loads the
module configuration from `GET /modules`.
