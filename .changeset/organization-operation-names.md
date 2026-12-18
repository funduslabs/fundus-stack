---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

The operations below `/api/platform/v1/organization/` follow policy 08 § 8.5 (1) and § 8.6 (1) and (4) (FUN-250). Breaking:

- `/organization/users/{id}/sessions[/{sessionId}]` → `/organization/users/{userId}/sessions[/{id}]`; `revokeUserSessions` → `deleteUserSessions`, `revokeUserSession` → `deleteUserSession`.
- `/organization/users/{id}/applications[/{applicationId}]` → `/organization/users/{userId}/authorized-applications[/{id}]`; `revokeUserApplication` → `deleteUserApplication`.
- `/organization/users/{id}/mfa` → `/organization/users/{userId}/mfa-factors`; `/organization/users/{id}/mfa/{mfaId}/reset` → `/organization/users/{userId}/mfa-factors/{id}/reset`.
- `/organization/service-accounts/{id}/credentials[/{credentialId}]` → `/organization/service-accounts/{serviceAccountId}/service-account-credentials[/{id}]`; `revokeServiceAccountCredential` → `deleteServiceAccountCredential`.
- The `DELETE`s of relationships are `delete…`: `deleteUserRoles`, `deleteUserPermissions`, `deleteTeamMembers`, `deleteTeamPermissions`, `deleteTeamRoles`, `deleteServiceAccountRoles`, `deleteServiceAccountPermissions` (were `remove…`).
- `platform-sdk`: the service account credentials resource calls the new paths; the generated types follow.
