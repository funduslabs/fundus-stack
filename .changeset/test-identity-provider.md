---
"@fundusstack/service-platform": minor
---

Add `POST /api/platform/v1/identity-providers/{id}/test`. With `platform.manage_identity_providers`, it fetches the discovery document and key set of an identity provider through the way out and answers `200` with each check (`discovery`, `issuer`, `endpoints`, `signing_keys`), whether it passed and why not (`unreachable`, `issuer_mismatch`, `no_signing_keys`, …). It starts no sign-in and stores nothing.
