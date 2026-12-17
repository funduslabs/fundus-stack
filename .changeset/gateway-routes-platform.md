---
"@fundusstack/service-platform": minor
---

A service of the installation registers gateway routes to targets outside the installation (FUN-213). It manages them with `/api/platform/v1/gateway-routes` (POST, GET, PATCH, DELETE), using its own credential only and always below its own slug. A route is off until switched on, is unique per target and tenant, and its events are `platform.gateway_route.*`. The token exchange accepts the audience `<slug>/<target>` of a route that is switched on, and the admission names the route's URL, tenant and authority. Both read the route for every call, and the final deletion of a product's data deletes its routes.
