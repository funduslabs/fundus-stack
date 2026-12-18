---
"@fundusstack/service-platform": patch
---

Every function of the service that can fail returns a result instead of throwing (07 Code style § 7.10); only routes, middleware, the plugin and the server commands throw, and the lint check `fundus/no-throw` holds that. Statuses and error codes are unchanged. A refusal inside a transaction rolls it back, and failures that were dropped silently, such as a failed realtime publish, are logged once.
