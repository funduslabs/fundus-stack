---
"@fundusstack/testing": minor
---

`findScenarioTagProblems` compares the tags of a service's scenarios with its OpenAPI documents without running them (policy 06 § 6.3 (5), 04 § 4.2 (2)): every documented status of every operation needs a scenario tagged `@operation:<operationId>:<status>`, every event of `x-fundus-events` and `x-fundus-consumes` one tagged `@event:<name>`, every receiver of a third party's webhooks one tagged `@webhook:<operationId>` and every MCP tool one tagged `@mcp:<tool>`; a tag of anything else is a problem too. Tags still missing can be listed as pending with a reason, and the list may only shrink.
