---
"@fundusstack/service-platform": patch
---

The link of an invitation mail takes the scheme of the public addresses (`publicScheme`), like every issuer. On a setup with `publicScheme: http`, such as the compose setup on `http://localhost:3000`, it linked to `https://` before, which the browser could not open.
