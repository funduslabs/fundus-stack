---
"@fundusstack/service-platform": patch
---

The `nonce` and PKCE verifier of a single sign-on are no longer stored: they are derived from the secret of the browser's interaction cookie and the sign-in's id (HMAC-SHA256 with distinct labels) when the sign-in starts and again at the callback. Migration `0044_sso_proofs_amr_admin_permission` drops the columns `nonce` and `code_verifier` of `identity_sign_in`.
