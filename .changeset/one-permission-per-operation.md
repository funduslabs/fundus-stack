---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

**Breaking:** every operation of the platform API declares one valid
`x-fundus-permission`, and a missing permission is `403` `permission_missing`.

- The five operations that were open to every `member` need
  `platform.view_directory`, which the built-in role `member` holds:
  `GET /organization`, `/organization/products`, `/organization/products/{id}`,
  `/organization/permissions` and `/organization/permissions/{id}`.
- A request whose principal lacks the permission of an operation on the
  organization or a collection is answered with `403` instead of `404` or an
  empty list. A resource that does not exist, or one of another tenant, is
  still `404`.
- A user's own authenticator apps moved from `/organization/users/{id}/mfa…`
  to `/auth/mfa-factors…` (list, create, delete, verify and the recovery
  codes), without a user ID and with the session cookie only. The admin's
  `GET /organization/users/{id}/mfa` and `POST …/{mfaId}/reset` stay, need
  `platform.manage_users` and also accept only the session cookie.
- `pnpm openapi:export` fails on any other value of `x-fundus-permission`.
