---
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
"@fundusstack/platform-sdk": patch
---

Exactly the operations of the authorisation server declare `x-fundus-credential: forwarded` (policy § 9.5 (2),
`FUN-189`): the OAuth and OpenID Connect endpoints, and the operations that issue, read, step up or end a session, an
MFA factor or a consent, also those of a user (`users/{id}/sessions`, `users/{id}/mfa`, `users/{id}/applications`).
`openapi:export` refuses the document when an operation declares it wrongly. The gateway forwards them unchanged,
sends a public operation no session cookie and no `Authorization`, and gives the event stream a JWT instead of the
cookie or token. It closes such a stream once its session or token is revoked, checked every
`durations.revocationCheck` (new, `5s`); the platform keeps a stream opened with the gateway's JWT open.
