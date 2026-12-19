---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/testing": minor
"@fundusstack/app-platform": patch
---

Breaking: booleans of the platform API and configuration start with `is`, `has`, `can` or `should` (07 Code style § 7.6 (3)).

API attributes and query parameters of `service-platform` (and the types of `platform-sdk`):

- `products`: `enabled` → `isEnabled`, `oauthResource` → `isOAuthResource`; `filter[enabled]` → `filter[isEnabled]`, `filter[usable]` → `filter[isUsable]`
- `tenant-products`: `enabled` → `isEnabled`, `filter[enabled]` → `filter[isEnabled]`
- `local-modules`: `enabled` → `isEnabled`
- `evaluations`, `subject-evaluations`: `results[].allowed` → `results[].isAllowed`
- `authorization-decisions`: `approved` → `isApproved`
- `users`: `breakGlass` → `isBreakGlass`, `mfaEnabled` → `isMfaEnabled`; meta `sendWelcomeEmail` → `shouldSendWelcomeEmail`
- `sessions`: `breakGlass` → `isBreakGlass`, `current` → `isCurrent`, `mfa` → `hasMfa`
- `tenants`, `organization`: `settings.security.mfaRequired` → `settings.security.isMfaRequired` (migration 0039 renames it in the stored settings)
- `notifications`: `read` → `isRead`, `filter[read]` → `filter[isRead]`
- assignment meta: `includeSubteams` → `shouldIncludeSubteams`
- list meta: `rangeTruncated` → `isRangeTruncated`

Configuration keys of `service-platform`: `http.validateResponses` → `http.shouldValidateResponses`, `oauth.jwksUri.allowHttp` → `oauth.jwksUri.isHttpAllowed`, `oauth.jwksUri.allowPrivateNetworks` → `oauth.jwksUri.canReachPrivateNetworks`, `webhooks.allowHttp` → `webhooks.isHttpAllowed`. The service refuses to start with an old key and names the new one.

`platform-sdk`: `localModules.create`/`update` take `isEnabled`, `notifications.update` takes `isRead`, `notifications.list`/`page` filter by `isRead`, assignees carry `shouldIncludeSubteams`. `testing`: the fake platform answers evaluations with `isAllowed`, and its interfaces use the new boolean names (`isEnabled`, `isRequired`, `hasPassed`, …).
