---
"@fundusstack/service-proxy": patch
---

The proxy gives each address of a customer's or public server 2 seconds instead of 250 milliseconds to accept a connection before it tries the next one. A single lost packet or a slow route no longer fails a call through the way out, to a customer service, to a proxy route or for a module file with `bad_gateway`.
