---
"@fundusstack/service-gateway": patch
---

A service may refuse a large body and close the connection while the gateway still sends the rest, such as with `413`. Its
answer now always reaches the client. Under load it was lost now and then, and the client got `502` `bad_gateway`. The same holds
for servers that are called through the way out.
