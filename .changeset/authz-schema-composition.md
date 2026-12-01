---
"@funduslabs/authz": minor
---

Add `composeSchema`, which composes the platform's SpiceDB base schema with the permission catalogue and the products' fragments, and `schemaFragmentProblemOf`, which checks a product's fragment against ADR G-0011 §7.4.6 (`<namespace>/…` names, `relation tenant: tenant`, every permission ending with `& tenant->member`). Moved from service-platform.
