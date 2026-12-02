---
"@funduslabs/secrets": minor
---

Add `createOAuthConnectionClient`: OAuth per person to a target system. It covers discovery (RFC 9728, RFC 8414), Dynamic Client Registration (RFC 7591) or a pre-registered client with a secret reference, the authorization code flow with S256 PKCE, a single-use `state` bound to tenant, person and browser session, and the resource indicator (RFC 8707). Refresh with rotation, `invalid_grant` detection and revocation (RFC 7009) are included. Tokens come back encrypted with the key ring.
