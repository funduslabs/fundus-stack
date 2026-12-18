---
"@fundusstack/service-platform": patch
---

The application context is gone. A request's functions get only the request context (request fields, tenant, principal); background work, outbox consumers and server commands get the logger and span of their work. Server commands no longer build the modules' consumer and operation lists and never create the telemetry.
