---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/core": minor
---

Register and manage customer services in `service-platform`. A user with `platform.manage_services` registers a service
with a slug that starts with `x-` and is unique in the organisation, its `https` URL and the PEM of the certificate
authority of its server certificate: `GET`/`POST /organization/customer-services` and
`GET`/`PATCH`/`DELETE /organization/customer-services/{id}` (table `registry_customer_service` with row-level security;
registration, change and removal are `platform.customer_service.created`, `.updated` and `.deleted`). A slug taken in the
organisation is `409` `customer_service_slug_taken`, which `core` adds to its error codes. `service-gateway` looks up the
services of a tenant with `X-Fundus-Lookup: customer-services`. The platform SDK gets `customerServices` and the hooks
`useCustomerServices` and `useCustomerService`.
