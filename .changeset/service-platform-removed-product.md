---
"@fundusstack/service-platform": patch
---

The platform starts again after a product that was in use was removed from `platform.products`. SpiceDB refused the schema without it, because relationships still used its relations, and the platform never became ready.

It now deletes what it stores about a removed product: that it is enabled, its permissions in roles and given directly, its relationships, the rights and bindings of its service account in the secret store and its gateway routes. This happens once no replica has listed the product for three times `durations.manifestRefresh` (3 minutes by default) and cannot be undone: a product that is added again later starts without them. A listed product that cannot be reached keeps everything.
