---
"@fundusstack/authz": minor
---

`SchemaPermission` takes `isPeopleOnly`. For such a permission of a product, `composeSchema` writes `tenant#assigned_<permission>: user` and `role#<permission>: user:*`, and the tenant's permission also needs `enabled_<namespace>->person`; `product` has the relation `person: user:*`, which the platform writes with `principal` (FUN-272).
