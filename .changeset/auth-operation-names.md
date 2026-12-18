---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

The operations below `/api/platform/v1/auth/` follow policy 08 § 8.5 (1) (FUN-250). Breaking:

- `POST /auth/authorizations/{id}/decision` moved to `/auth/authorizations/{id}/decide` (`decideAuthorization`).
- `GET /auth/mfa-factors/{id}/codes` moved to `/auth/mfa-factors/{id}/recovery-codes` (`getUserMfaRecoveryCodes`). `POST …/codes` moved to `/auth/mfa-factors/{id}/regenerate-recovery-codes` and is `regenerateRecoveryCodesMfaFactor` (was `regenerateUserMfaRecoveryCodes`).
- Renamed operation IDs: `enrollSignInMfa` → `enrollMfaSignIn`, `resendSignInCode` → `resendCodeSignIn`, `verifySignInEmailCode` → `verifyEmailCodeSignIn`, `verifySignInMfa` → `verifyMfaSignIn`, `revokeDelegation` → `deleteDelegation`.
- `platform-sdk`: the generated types follow.
