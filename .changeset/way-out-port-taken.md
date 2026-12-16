---
"@fundusstack/service-gateway": patch
---

The gateway ends with exit code 1 when its way out cannot listen, as it does for a taken public port. Before, it went on
without the way out, and whatever held the port got the calls of the services, their JWTs included.
