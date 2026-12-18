---
"@fundusstack/service-platform": patch
---

The shared OpenAPI components and the root `x-fundus-events` are kept in `openapi/components.json` and added to `/_openapi.json` by a middleware; the routes in `src/routes/_openapi/` that only carried them and answered `404` are gone (FUN-250). The document is unchanged.
