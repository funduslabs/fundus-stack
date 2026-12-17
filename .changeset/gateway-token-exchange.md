---
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
---

The gateway gets the JWT it sends instead of a session cookie or a service account's access token by RFC 8693 token
exchange at the token endpoint (policy § 9.2 (6), `FUN-189`). `POST /auth/oauth/token` accepts a session ID
(`subject_token_type` `urn:fundus:params:oauth:token-type:session_id`) or an opaque access token as `subject_token`
only from `client_id` `service-gateway`, authenticated by the gateway's client certificate of the internal authority
alone (`tls_client_auth`, RFC 8705), and issues the JWT of the receiver in `audience` (the platform or a service the
tenant enabled). The lookup `X-Fundus-Lookup: exchange` and the setting `platform.http.behindGateway` are gone: remove
the setting from `fundus.config.yaml`; the chart no longer sets it. The exchange needs mutual TLS between the gateway and the platform (`gateway.tls`
and `platform.http.tls`); without it the gateway answers `502` instead of passing the credential on. The Valkey cache
and its deletion on revocation stay.
