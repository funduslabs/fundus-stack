---
"@fundusstack/service-platform": patch
"@fundusstack/platform-sdk": patch
---

The authorisation API refuses the relations internal to the SpiceDB schema for every caller (`400` `invalid_request`,
`FUN-283`): `tenant` `assigned_<permission>` and every permission of `role` (`<permission>`, `grants_<permission>`).
They held whether or not their product was enabled for the tenant, so asking for them could answer `true` for a product
that is not enabled. `POST /authz/evaluations`, `POST /authz/subject-evaluations`, `GET /authz/resources` and
`GET /authz/subject-resources` refuse them; ask for the permission on `tenant` instead.
`platform-sdk`: the generated API types carry the new descriptions.
