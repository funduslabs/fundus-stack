---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/app-platform": patch
---

**Breaking:** a failed permission check on a single user, team, service account or session of the caller's tenant is
`403` `permission_missing`, no longer `404` or an empty list. Only what does not exist, or belongs to another tenant,
is `404`.

- The sessions, applications and authenticator apps of a user and the credentials of a service account answer `403` to
  whoever may not see them, and `404` for an unknown, foreign or deleted user or account. All four were an empty list.
- Changing or deleting a user, team or service account without the permission is `403`, whatever the id names.
- `getUser` declares `x-fundus-permission` `user#view` and `getServiceAccount` `service_account#view`: a user or
  service account still reads itself without `platform.view_directory`.
- The host shows nothing for a section the viewer lacks the permission for, and has its own text for
  `permission_missing`.
