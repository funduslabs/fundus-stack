---
"@fundusstack/testing": patch
---

The fake platform denies every permission on the product's own resources while the organisation has not enabled the product, as the platform does: `POST /authz/evaluations` answers `false` and `GET /authz/resources` lists none.
