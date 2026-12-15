---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/authz": minor
"@fundusstack/core": minor
"@fundusstack/testing": minor
"@fundusstack/app-platform": minor
---

**Breaking:** service accounts sign in with OAuth client credentials, and personal access tokens (`fpat_`) and API
tokens (`fsat_`) are gone.

- A service account is an OAuth client: its `client_id` is its ID. It authenticates at `POST /auth/oauth/token` with a
  client secret (`client_secret_basic`) or a signed assertion (`private_key_jwt`) and gets an opaque access token
  (`fcat_…`) without a refresh token, bound to the platform or to one enabled product (`audience`). Secrets and tokens
  are stored only as hashes.
- New operations `GET`/`POST /organization/service-accounts/{id}/credentials` and
  `DELETE …/credentials/{credentialId}` (`service-account-credentials`; `platform.manage_service_accounts`) create,
  list and revoke client secrets and public keys, at most 2 open at a time (`409` `credential_limit_reached`, which
  `core` adds). A secret is returned once in `meta.secret`. Events: `platform.service_account_credential.created` and
  `.revoked`.
- Suspending or deleting a service account, or suspending its tenant, revokes its credentials and tokens for good;
  a suspended, expired or deleted account and a revoked credential are refused in the next request. An account that
  expires has no event: its credentials are refused while it is expired, and work again if its expiry date is moved.
- Removed: `GET`/`POST …/users/{id}/tokens`, `GET`/`POST …/service-accounts/{id}/tokens` and their `DELETE`
  operations, the table `identity_token` (migration `0023_service_account_credentials`), the permission
  `platform.create_personal_access_token` (also removed from `authz` and from the fake platform of `testing`), the
  settings `tokens.maxLifetime` and `durations.tokenActivity`, and the events `platform.token.created`.
  `platform.token.revoked` stays for OAuth tokens of users.
- The security scheme `bearerToken` now means the access token of a service account.
- `platform-sdk`: `serviceAccounts.tokens` and `useServiceAccountTokens` are replaced by `serviceAccounts.credentials`
  and `useServiceAccountCredentials`. `app-platform` shows client secrets instead of API tokens and no longer lists
  personal access tokens of a user.
