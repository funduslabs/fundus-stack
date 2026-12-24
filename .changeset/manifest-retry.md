---
"@fundusstack/service-platform": patch
---

A replica that starts before a product answers has the product's manifest within seconds. It used to try again only after `durations.manifestRefresh` (1 minute); until then the product was off on this replica, and MCP clients could not sign in for it (`invalid_target`), although other replicas knew it. The replica now tries again after 1 second, then after twice as long each time, at most every 10 seconds.
