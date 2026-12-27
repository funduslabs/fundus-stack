---
"@fundusstack/platform-sdk": minor
"@fundusstack/server-sdk": minor
"@fundusstack/testing-sdk": minor
"@fundusstack/module-sdk": minor
---

`service-gateway`, the single entry point of an installation, is now called `service-proxy`. The slug `gateway` is free for a
product, and the platform reserves `proxy` instead. Update every service, chart and configuration of an installation together: an old
and a new part do not work with each other.

| Before                                                   | Now                                               |
| -------------------------------------------------------- | ------------------------------------------------- |
| Image, chart and Helm values `service-gateway`           | `service-proxy`                                   |
| Section `gateway:` of `fundus.config.yaml`               | `proxy:`; a file with only the old one is refused |
| Common name and `client_id` `service-gateway`            | `service-proxy`                                   |
| Audience `gateway` of the way out (`WAY_OUT_AUDIENCE`)   | `proxy`                                           |
| Service `<release>-service-gateway-way-out`              | `<release>-service-proxy-way-out`                 |
| `/api/platform/v1/gateway-routes`                        | `/api/platform/v1/proxy-routes`                   |
| Events `platform.gateway_route.*`                        | `platform.proxy_route.*`                          |
| `gatewayRoutes`, `IGatewayRoute` and the types around it | `proxyRoutes`, `IProxyRoute`                      |

A migration renames the table of the routes and keeps its rows; webhook subscriptions to the old event types follow. `loadFundusConfig` takes
`formerSection`, the name a section had before.
