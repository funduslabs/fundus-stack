---
"@fundusstack/platform-sdk": patch
---

`customerServices.list`, `.page`, `.get`, `.create` and `.update` return the read-only `manifestState`,
`manifestReason` and `manifestFetchedAt` of a customer service. The resource schema dropped them before.
