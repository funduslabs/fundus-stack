---
"@fundusstack/server": minor
"@fundusstack/service-gateway": minor
"@fundusstack/service-platform": minor
---

Only `service-gateway` writes the access log (policy § 10.4 (1)): one entry for every request it forwards, with the
method, the path template of the OpenAPI document of the service that serves it instead of the path of the request
(§ 10.6 (2)), the status, the duration and the tenant once it is known, and never `sub`, `act`, the client's address,
the query or the user agent. A path that no document has a template for is logged with a template in which every part
the client chose is a parameter (`/api/<slug>/{path}`, `/api/x-{name}/{path}`, `/_modules/{path}`, `/{path}`).

Breaking: `@fundusstack/server` no longer exports `logAccess`, and `service-platform` writes no access log, so a
proxied call is logged once and no ID of a path reaches the log. A service drops its `logAccess` middleware with this
version.
