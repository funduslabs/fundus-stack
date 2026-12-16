---
"@fundusstack/service-platform": patch
---

The OpenAPI document lists every event type the platform publishes in its root `x-fundus-events`, and `pnpm
openapi:export` fails when that list lacks a type an operation publishes or `x-fundus-consumes` or `x-fundus-mcp-tools`
sit on the wrong operation (policy 08 § 8.5).
