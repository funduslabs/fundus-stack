---
"@fundusstack/server": minor
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
---

Every line a service writes is a JSON log entry, and every service exposes its metrics (policy § 10.2).

- The Prometheus endpoint is on by default, on port `9464` of every address (`telemetry.prometheus`; `host` was `127.0.0.1`, and the endpoint was off until configured). Never publish that port with the API; limit who reaches it to Prometheus. The local `fundus.config.yaml` of `service-gateway` uses `127.0.0.1:9465`.
- New `logProcessErrors({ nitroApp, logger })` of `@fundusstack/server`: logs an unhandled rejection or uncaught exception at `error` with only the error's name, code and stack trace, and stops h3 from printing an error before the error handler logs it. Both services call it in their plugin and replace Nitro's own handlers, which printed the whole error, in `nitro.config.ts` (see the README of `@fundusstack/server`).
- The HTTP server srvx runs `silent`: no start and stop lines, which were no JSON and ran into the `service stopping` entry.
