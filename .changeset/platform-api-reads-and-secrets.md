---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/app-platform": patch
"@fundusstack/server": minor
"@fundusstack/testing": minor
---

The platform API follows more of policy 08 (`FUN-252` part A). Breaking for clients of the API:

- The recovery codes of an authenticator app are returned in `meta.secret` as an array, no longer in
  `meta.recoveryCodes` (§ 8.10 (7)): `verifySignInMfa`, `verifyUserMfaFactor` and `regenerateUserMfaRecoveryCodes`.
- The roles and permissions given directly to a user, team or service account are paged with `page[size]`,
  `page[after]` and `page[before]` (§ 8.9 (1)); the answers carry `links`. The members of a team and the assignees of
  a role or permission also accept `page[before]`.
- Every timestamp the API accepts is UTC and ends in `Z` (§ 8.7 (2)); a time with an offset is `400`.

Also: `getAuthorization`, `getPermission`, `getUserApplication` and `getCertificateAuthority` document and send their
`ETag` (§ 8.9 (4)), the schema `Error` requires `detail` (§ 8.8 (2)), and the OpenAPI export fails on a list without
the page parameters or a single resource without `ETag`.

- `platform-sdk`: `serviceAccounts.roles` and `.permissions` read every page; `.rolesPage` and `.permissionsPage`
  read one. The generated types follow the API.
- `server`: `ErrorObject.detail` is required.
- `testing`: the fake platform accepts only a UTC `occurredAt` for an event, as the platform does.
- `app-platform`: reads the recovery codes from `meta.secret` and every page of a holder's roles and permissions.
