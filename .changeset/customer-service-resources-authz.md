---
"@fundusstack/authz": minor
---

The base schema of `composeSchema` has `customer_resource` for the resources of customer services: the object `<tenant>/<slug>/<kind>/<id>` has `owner`, `editor`, `viewer` and a `parent`, and `manage`, `edit` and `view` follow the parent. The account a customer service is registered with (`tenant#event_publisher`) also holds `platform_write_relationships`, `platform_read_relationships` and `platform_check_access`.
