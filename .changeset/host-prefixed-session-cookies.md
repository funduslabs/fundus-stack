---
"@funduslabs/service-platform": minor
---

**Breaking:** the session cookies are named `__Host-fundus_session` and
`__Host-fundus_operator_session`, and the operator cookie is `SameSite=Lax`
like the user cookie. Cookies under the old names are not read: users and
operators sign in again.
