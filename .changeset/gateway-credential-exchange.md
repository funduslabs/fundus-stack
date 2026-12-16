---
"@fundusstack/service-gateway": minor
"@fundusstack/service-platform": minor
---

The gateway exchanges the session cookie or the service account's access token for a platform JWT on the operations of
`service-platform` that are not part of its authorisation server, and forwards neither the cookie nor the token there
(policy § 9.5 (2)). Operations that need the session itself (the sessions of a user, the event stream), the authorisation
server and the operations for operators get the request unchanged; the OpenAPI document marks the first with
`x-fundus-credential: forwarded`. The gateway checks the `Origin` of writes with a session cookie itself.

The JWTs are cached in Valkey for less than the 60 seconds they are valid, and revoking a session or token deletes them,
so it is refused with the next request. Set the new `gateway.valkey.url` to the platform's Valkey (the compose setup
does); without it the gateway asks the platform on every request.

Set `platform.http.behindGateway: true` when the gateway is the only way to reach the platform (the compose setup does).
It is off by default: the platform then exchanges nothing and the gateway forwards the credential as before. The gateway
now also removes `X-Fundus-Lookup` from the requests of clients.
