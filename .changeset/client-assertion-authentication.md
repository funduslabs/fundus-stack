---
"@funduslabs/platform-sdk": minor
"@funduslabs/service-platform": minor
---

**Breaking.** The platform no longer accepts `client_secret` in the request body. The generated types drop
`client_secret` from the token and revocation requests and add `client_assertion_type` and `client_assertion`.
Applications register `client_secret_basic` or `private_key_jwt` (with `jwks` or `jwks_uri`) instead of
`client_secret_post`.
