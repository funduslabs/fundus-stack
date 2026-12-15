---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/core": minor
---

Register modules per tenant in `service-platform` and return them in one ordered list. A user with
`platform.manage_modules` registers a customer module with a name, a description, an `https` URL and a slug that starts
with `x-` and is unique in the organisation: `GET`/`POST /organization/customer-modules` and
`GET`/`PATCH`/`DELETE /organization/customer-modules/{id}` (table `registry_customer_module` with row-level security;
registration, change and removal are `platform.customer_module.created`, `.updated` and `.deleted`). A slug taken in the
organisation is `409` `customer_module_slug_taken`, which `core` adds to its error codes together with
`local_module_slug_taken`. `GET /organization/modules` returns all modules of the organisation in one list: first the
modules of the installation that are enabled for it, in the order of the configuration, then the active customer modules
in the order of registration. The address of a product's module is now `platform.products[].module.url` in the
configuration of the installation, not the service manifest. A user with `platform.develop_modules` keeps local modules
(a slug and a `localhost` or `127.0.0.1` address with a port) that only they see: `GET`/`POST /auth/local-modules` and
`PATCH`/`DELETE /auth/local-modules/{id}`. `service-gateway` looks up the module addresses and the active local modules
of the calling user with `X-Fundus-Lookup: modules`. The platform SDK gets `customerModules`, `localModules` and
`modules` and the hooks `useCustomerModules`, `useCustomerModule`, `useLocalModules` and `useModules`.
