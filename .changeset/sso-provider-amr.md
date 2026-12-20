---
"@fundusstack/service-platform": minor
---

The ID tokens of a single sign-on session carry the `amr` the identity provider reported in its ID token instead of an empty one: only an array, only short tokens (`[A-Za-z0-9_.:-]{1,32}`), without repeats, at most 10; anything else gives none. It is stored with the session (`identity_session.amr`, migration `0044_sso_proofs_amr_admin_permission`). Sessions of an email code keep their `amr`.
