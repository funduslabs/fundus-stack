---
"@fundusstack/service-platform": minor
---

A service of the installation can manage demos without an operator: `platform.demos.service` names its slug and public keys,
`platform.demos.products` the products every demo has. Off by default. The operations `/demo-tenants` answer only at the
internal address, need the new permission `manage_demos` and reach only tenants marked as demos (`404` for every other). The
service creates a demo with an invented owner, gets JWTs of 15 seconds in the name of its invented people while the demo is
being filled, and hands it over in two phases that end everything the filling could still use. Until then the demo gets no
identity provider, webhook subscription, customer service, customer module or secret source (`409`). Nobody signs in as an
invented person. The table of the tenants gets the columns `phase`, `closed_at` and `example_owner_id`.

For every installation: a request to the platform that has not arrived completely within the new `durations.requestBody` (15
seconds) is cut off. Before a downgrade, finish or delete demos that are being filled and remove `demos.service` (see the
README).
