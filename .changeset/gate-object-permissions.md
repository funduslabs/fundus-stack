---
"@fundusstack/service-platform": patch
"@fundusstack/platform-sdk": patch
---

Deny the permissions on a product's own resources while the product is not enabled for the tenant.

- `POST /authz/evaluations` answers `false` for every check on a resource type `<namespace>/…` of a product that is not enabled for the tenant, and `GET /authz/resources` lists none, also when another service asks. Until now only the tenant-wide permissions of the product were denied, unless the product's schema fragment passed through one of them.
- The relationships are kept: enabling the product again restores the earlier answers.
- `@fundusstack/platform-sdk`: the descriptions of the two operations say so.
