# @fundusstack/server-sdk

## 0.92.1

### Patch Changes

- Updated dependencies [7f46fc4]
  - @fundusstack/platform-sdk@0.92.1

## 0.92.0

### Patch Changes

- 62aaa0e: A service of the installation can register the address of a server outside the installation without a certificate authority, for a server with a certificate of a public one, and it can block an address (`isBlocked` of `address-certificate-authorities`). The proxy then refuses every call of the organisation to it with the new error `outbound_address_blocked`. The addresses of a product that the organisation disabled count as blocked until it is enabled again.
- Updated dependencies [62aaa0e]
  - @fundusstack/platform-sdk@0.92.0

## 0.91.0

### Patch Changes

- Updated dependencies [af4ad71]
  - @fundusstack/platform-sdk@0.91.0

## 0.90.0

### Patch Changes

- Updated dependencies [90fbf23]
  - @fundusstack/platform-sdk@0.90.0

## 0.89.0

### Patch Changes

- Updated dependencies [a0fc578]
  - @fundusstack/platform-sdk@0.89.0

## 0.88.1

### Patch Changes

- 3212551: `discoverOAuthTarget` with a configured `issuer` takes the `scopes_supported` of the resource's metadata when the challenge names no `scope` and the metadata names that issuer, so a target such as Slack's MCP server gets the scopes it requires. Missing or unreadable metadata still gives a target without scopes.
- @fundusstack/platform-sdk@0.88.1

## 0.88.0

### Patch Changes

- Updated dependencies [fbfe1a7]
  - @fundusstack/platform-sdk@0.88.0

## 0.87.0

### Minor Changes

- f19edfd: `service-gateway`, the single entry point of an installation, is now called `service-proxy`. The slug `gateway` is free for a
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

### Patch Changes

- Updated dependencies [f19edfd]
  - @fundusstack/platform-sdk@0.87.0

## 0.86.0

### Minor Changes

- 39fb2c2: `createCollectionDocument` takes `total` and writes it into `meta.page.total`. The lists of users, teams and service accounts of the platform count the resources of all pages with `page[total]=true`.

### Patch Changes

- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
  - @fundusstack/platform-sdk@0.86.0

## 0.85.0

### Patch Changes

- @fundusstack/platform-sdk@0.85.0

## 0.84.0

### Minor Changes

- `@fundusstack/server-sdk` replaces ten packages, which are no longer published. It has no root import. Nothing they
  export changed, only where it is imported from:

  | Before                                      | Now                                                    |
  | ------------------------------------------- | ------------------------------------------------------ |
  | `@fundusstack/server`                       | `@fundusstack/server-sdk/http`                         |
  | `@fundusstack/config`                       | `@fundusstack/server-sdk/config`                       |
  | `@fundusstack/events-server`                | `@fundusstack/server-sdk/events`                       |
  | `@fundusstack/events-server`, webhooks only | `@fundusstack/server-sdk/webhooks`                     |
  | `@fundusstack/authz`                        | `@fundusstack/server-sdk/spicedb`                      |
  | `@fundusstack/secrets`                      | `@fundusstack/server-sdk/secrets`                      |
  | `@fundusstack/secrets/secretSource.v1.json` | `@fundusstack/server-sdk/secrets/secretSource.v1.json` |
  | `@fundusstack/mail`                         | `@fundusstack/server-sdk/mail`                         |
  | `@fundusstack/mail/mailService.v1.json`     | `@fundusstack/server-sdk/mail/mailService.v1.json`     |
  | `@fundusstack/mtls`                         | `@fundusstack/server-sdk/mtls`                         |
  | `@fundusstack/static-server`                | `@fundusstack/server-sdk/static`                       |
  | `@fundusstack/approvals`                    | `@fundusstack/server-sdk/approvals`                    |
  | `@fundusstack/pseudonymization`             | `@fundusstack/server-sdk/pseudonymization`             |

  The webhook functions are `createWebhookSecret`, `signWebhook`, `verifyWebhookSignature`, `postWebhook` and
  `isForbiddenAddress`.

- Everything in the repository now has one version: every package, image and chart.
