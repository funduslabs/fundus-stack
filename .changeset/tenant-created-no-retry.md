---
"@fundusstack/service-platform": patch
---

The outbox consumer of `platform.tenant.created` writes the relationships of a new tenant itself when the dispatcher
delivers the event before them, instead of failing the attempt and repeating the event with backoff.
