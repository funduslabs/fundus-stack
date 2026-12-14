---
"@funduslabs/service-platform": minor
"@funduslabs/module-platform": patch
---

Writes with a session cookie are refused with `403` `forbidden` unless their `Origin` header names the requested host, over HTTPS, or over HTTP on a loopback name. Clients that send a session cookie from outside a browser must send `Origin`. `pnpm dev` of the host names the platform's origin on its proxied writes.
