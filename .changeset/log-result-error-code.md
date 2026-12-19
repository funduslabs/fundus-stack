---
"@fundusstack/core": patch
"@fundusstack/events-server": patch
---

A failed result's error (`{ code, detail, cause }`) is logged with its `code` and a description of its `cause`, never its `detail`. Before, `createLogger` logged it only as `{ name: "object" }`. An `outbox message failed` entry now names the message's `kind` and, for an event, its `eventType` and `eventTarget`, so the failing consumer can be told apart.
