---
"@fundusstack/server": minor
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
---

Request spans and `http.server.request.duration` record the route as `http.route`, the path template of the OpenAPI document (`/api/platform/v1/webhook-subscriptions/{id}`), never the path with its ids (policy § 10.4 (1), § 10.8 (2)). Breaking: the attribute `fundus.operation_id`, on the Prometheus endpoint the label `fundus_operation_id`, is removed. Dashboards and alerts that select on `fundus_operation_id` select on `http_route` instead. The span is still named after the `operationId`.
