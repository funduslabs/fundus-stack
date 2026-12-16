---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/authz": minor
"@fundusstack/testing": minor
---

**Breaking:** the authorisation API and `POST /events` decide by the permissions of the caller in SpiceDB, not by the
kind of its credential.

- `POST /authz/relationship-updates`, `DELETE /authz/relationships` and `POST /events` are only for services, with the
  service's own JWT (`client_credentials`). A person's JWT gets `403` `permission_missing`, whether a service forwards
  or exchanges it, so a product that writes relationships or delivers events with the JWT of a request must use its own.
- `GET /authz/relationships` needs `platform.view_access` or the service's own JWT.
- `POST /authz/evaluations` and `GET /authz/resources` answer about the caller only: a `subject` in a check or
  `filter[subject]` is `400`. Ask about a subject, also about yourself by name, with `POST /authz/subject-evaluations`
  or `GET /authz/subject-resources`. They need `platform.view_access` or a service that the tenant has enabled, so a
  disabled product can no longer ask.
- `POST /events` refuses a caller that may not deliver events with the code `permission_missing` instead of
  `forbidden`.
- The platform stores the permissions of services as relationships: `tenant#service@service_account:<slug>` for every
  installed product in every tenant, also in existing ones at its next start, and
  `product_namespace:<namespace>#writer@service_account:<slug>`, the namespace a service writes.
- `@fundusstack/platform-sdk`: `authz.check`, `checkMany` and `listResources` call the new operations when a subject
  is given.
- `@fundusstack/authz`: the base schema of `composeSchema` has `tenant#service`, the definition `product_namespace` and
  the permissions of services, and refers to `platform.view_access`, which the catalogue must contain.
- `@fundusstack/testing`: the fake platform behaves the same way.

`fundus-mcp-gateway`, which consumes this API as a released package, must follow these changes when it updates.
