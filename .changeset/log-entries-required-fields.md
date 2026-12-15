---
"@fundusstack/core": minor
"@fundusstack/server": minor
"@fundusstack/events-server": minor
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
---

**Breaking:** log entries follow policy 10 Observability: fixed messages, the required fields and no error text.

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
