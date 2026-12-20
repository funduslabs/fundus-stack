---
"@fundusstack/service-platform": patch
"@fundusstack/service-gateway": patch
---

From `@fundusstack/mtls`: a call of the platform through the way out (for example the manifest of a customer service) is sent once more when the gateway closed its kept-alive connection at the same moment, instead of failing with "The way out cannot be reached.". From `@fundusstack/server`: request metrics carry `server_port`, so the gateway's way out is counted apart from its public port.
