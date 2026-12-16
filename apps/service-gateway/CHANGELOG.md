# @fundusstack/service-gateway

## 0.8.0

No changes in this release.

## 0.7.0

### Minor Changes

- f1aff68: **Breaking:** log entries follow policy 10 Observability: fixed messages, the required fields and no error text.

  - `createLogger` requires `service: { name, version }`, writes them as `service.name` and `service.version` (the
    field `service` is gone) and writes every level to stdout. A caught error goes into the field `error`; of it only
    `name`, `code`, the stack trace without the message and the same of its causes are written.
  - `@fundusstack/server`: request log entries carry `spanId` and, once the caller is known, `sub`, `tenantId` and `act`
    (`RequestFields.identifyCaller`; `createProductAuthenticationMiddleware` calls it). A server error is logged once, as
    `request failed`; a refused JWT is not logged. `handOverErrors` marks every error handled, so h3 no longer prints
    unexpected errors with their message. `PlatformJwtVerification` of status `unavailable` carries the caught error in
    `cause` instead of `reason`.
  - `@fundusstack/events-server`: `startPollingWorker` takes `name` instead of `failureMessage` and logs
    `background round failed` with the field `worker`. The failure of an outbox message's last attempt is an `error`
    (`OutboxHandling.maxAttempts`).
  - Operators: `msg` values changed (`start step done` and `start step failed; retrying` with the field `step`), error
    texts (`reason`, `cause`) are now the field `error`, refused client assertions, refused JWTs and accepted invitations
    are not logged, and a dead internal webhook delivery is an `error`.

- fc8d3eb: Add `service-gateway`, the single entry point of an installation, and move the proxy to the products out of `service-platform`. The gateway forwards `/api/<slug>/…` of a product, `/api/platform/…`, `/.well-known/…` and everything else, streamed in both directions, with the image `fundus-gateway`, `/health/live`, `/health/ready` and `/version`. For a call to a product it asks `service-platform` for an admission (tenant, credential, enabled product, rate limits, product JWT) with the header `X-Fundus-Admission: 1`; `service-platform` no longer forwards anything and checks neither `<slug>.use` nor the permission of a route rule: the product does. The `compose` setup puts the gateway between the proxy and the platform replicas.

### Patch Changes

- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [85893e3]
- Updated dependencies [1ae137e]
- Updated dependencies [849f115]
- Updated dependencies [2e4763c]
- Updated dependencies [08d1fc5]
- Updated dependencies [fcb6c67]
  - @fundusstack/core@0.3.0
  - @fundusstack/config@0.2.0
  - @fundusstack/manifest@0.5.0
  - @fundusstack/server@0.8.0
