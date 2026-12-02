---
"@funduslabs/platform-sdk": minor
---

Manage service accounts: `serviceAccounts.create` (with an optional `idempotencyKey`), `update` and `delete` (with the `ETag` of the account as the caller read it, refused with `412` when it changed since), `serviceAccounts.tokens` (`list`, `page`, `create` with the secret shown once, `revoke`), and the roles and permissions given to an account directly (`roles`, `addRoles`, `removeRoles`, `permissions`, `addPermissions`, `removePermissions`). Read service accounts carry `ownerId`. React hooks `useServiceAccountTokens`, `useServiceAccountRoles` and `useServiceAccountPermissions`.
