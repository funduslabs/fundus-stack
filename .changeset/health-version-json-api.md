---
"@fundusstack/server": minor
"@fundusstack/testing": minor
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
"@fundusstack/platform-sdk": minor
---

Health and version follow policy 08 § 8.2 (3) and § 8.3 (1) (FUN-250). Breaking:

- `@fundusstack/server`: `handleLiveness`, `handleReadiness` and `handleVersion` answer JSON:API (`application/vnd.api+json`) with the `ETag` of their resource: `health-checks` `live` and `ready` (`status`, `checks`) and `versions` named by the build (`name`, `version`, `apiVersions`). A failing readiness check is `503` with one error `unavailable` per failing check and every check in `meta.checks`. Serve them at `/api/<slug>/v<N>/health/live`, `…/health/ready` and `…/version`.
- `@fundusstack/service-platform`: `GET /health/live`, `GET /health/ready` and `GET /version` moved to `/api/platform/v1/health/live`, `/api/platform/v1/health/ready` and `/api/platform/v1/version`; the image's health check and the chart's probes follow.
- `@fundusstack/service-gateway`: checks the readiness of `service-platform` at its new path; its own `/health/*` and `/version` answer JSON:API.
- `@fundusstack/testing`: the contract feature `system` calls `getLiveness`, `getReadiness` and `getVersion` by `operationId` (step `the contract tests call {string}`, replacing `the contract tests send {word} {string}`) and expects JSON:API; `startServiceProcess` takes `livenessPath` (`/health/live` when absent).
- `@fundusstack/platform-sdk`: the generated types name the new paths.
