---
"@fundusstack/platform-sdk": patch
---

Regenerate the types of the platform API: the description of `GET /auth/sso/callback` (`getSsoCallback`) says that the PKCE verifier and the `nonce` are derived from the browser's interaction cookie and that the platform's ID tokens pass on the provider's `amr`.
