---
"@fundusstack/server": minor
"@fundusstack/events-server": patch
"@fundusstack/static-server": patch
"@fundusstack/service-platform": patch
---

Every error is logged once, and no log entry or answer holds an error's message or a configured name (policy § 10.4 (3), § 10.6).

- `@fundusstack/server`: `handleReadiness` takes `{ readinessChecks, logger }` (breaking: `logger` is new) and logs every failing check at `warn` (`readiness check failed`, `check`, and `error` for a check that rejects). A check that rejects is shown as `The readiness check <name> failed.` instead of its message.
- `@fundusstack/events-server`: a failed outbox message stores the error's name and code as `last_error`, not its message.
- `@fundusstack/static-server`: `service started` no longer names the configured URL.
- `service-platform`: a tenant webhook delivery that dies is logged at `error` (`tenant webhook delivery is dead`). Log entries no longer name a configured product or internal subscriber, nor the reason of an unusable manifest; the registry entry of the product shows both. A start step that is not done yet no longer shows the message of its last failure in the readiness answer.
