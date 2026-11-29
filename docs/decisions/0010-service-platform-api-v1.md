# 0010: service-platform API v1

- Status: accepted
- Date: 2026-11-29
- Builds on: [G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md), [G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md)

Contract: [`apps/service-platform/openapi/v1.yaml`](../../apps/service-platform/openapi/v1.yaml),
one document for tenant origins and the base host. Diagrams: [G-0012 board](https://github.com/funduslabs/workspace/blob/main/docs/decisions/assets/G-0012-platform-access-model.html).

## Context

G-0012 fixed the style, credentials and access model of every API. This ADR
fixes which resources `service-platform` offers in v1. v1 is the slice that
lets `mcp-gateway` be built end to end; the other platform features of G-0011
§9 follow in v1.x without breaking changes.

## Decision

One API, `/api/platform/v1`, for every principal (G-0012 §2). On a tenant
origin the tenant comes from the host. On the base host there is no tenant:
operators sign in and use the operator operations there.

### Tenant operations

| Resource                                            | Operations                                                 | Permission                                            | Events                                                                                           |
| --------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `tenant` (singleton: name, locale, settings)        | `GET`, `PATCH` (incl. `settings.security.mfaRequired`)     | `member` / `admin`                                    | `tenant.updated`                                                                                 |
| `auth/me`                                           | `GET` (`include=teams,grantedProducts`)                    | self                                                  | —                                                                                                |
| `auth/me/mfa` ¹                                     | list, `POST`, `verify`, `DELETE`                           | self (session only)                                   | `mfa_factor.created`, `.activated`, `.deleted`                                                   |
| `auth/me/mfa/{id}/codes` ¹                          | `GET` (count), `POST` (regenerate)                         | self (session only)                                   | `recovery_codes.generated`                                                                       |
| `auth/sign-ins` ¹                                   | `POST`, `verify-email-code`, `enroll-mfa`, `verify-mfa`    | public (bound to the browser)                         | `session.created`, `sign_in.failed`, `mfa_factor.activated`                                      |
| `auth/sessions/current` ¹                           | `GET`, `DELETE`                                            | self                                                  | `session.revoked`                                                                                |
| `auth/invitations/accept`                           | `POST` (returns a sign-in)                                 | public (token in the body)                            | `user.created`, `session.created`                                                                |
| `organization/users`                                | list, `POST`, `GET`, `PATCH` (incl. `status`), `DELETE`    | `view_directory` / `manage_users`                     | `user.created`, `user.updated`, `user.deactivated`, `user.reactivated`, `user.deleted`           |
| `organization/users/{id}/tokens`                    | list, `POST` (self only), `DELETE`                         | `user#view_credentials` / `user#manage_credentials` ³ | `token.created`, `token.revoked`                                                                 |
| `organization/users/{id}/applications`              | list, `GET`, `DELETE`                                      | `user#view_credentials` / `user#manage_credentials` ³ | `oauth_consent.revoked`                                                                          |
| `organization/users/{id}/mfa`                       | list (read-only)                                           | `manage_users`                                        | —                                                                                                |
| `organization/users/{id}/mfa/{mfaId}/reset`         | `POST`                                                     | `manage_users` (owner: `manage_roles`)                | `user.mfa_reset`                                                                                 |
| `organization/teams`                                | list, `POST`, `GET`, `PATCH`, `DELETE`                     | `view_directory` / `manage_teams`                     | `team.created`, `team.updated`, `team.deleted`                                                   |
| `organization/teams/{id}/relationships/members`     | `GET`, `POST`, `DELETE` (users, service accounts)          | `manage_teams`                                        | `team.member_added`, `team.member_removed`                                                       |
| `organization/invitations`                          | list, `POST`, `GET`, `PATCH` (`status: revoked`), `resend` | `manage_users`                                        | `user.invited`, `invitation.revoked`, `invitation.resent`                                        |
| `organization/role-assignments` (`owner`, `admin`)  | list, `POST`, `DELETE`                                     | `view_access` / `manage_roles`                        | `role_assignment.created`, `role_assignment.deleted`                                             |
| `organization/service-accounts`                     | list, `POST`, `GET`, `PATCH` (incl. `status`), `DELETE`    | `manage_service_accounts`                             | `service_account.created`, `.updated`, `.suspended`, `.deleted`                                  |
| `organization/service-accounts/{id}/tokens`         | list, `POST`, `DELETE`                                     | `manage_service_accounts`                             | `token.created`, `token.revoked`                                                                 |
| `products` (catalogue: plans, `license`)            | list (`filter[licensed]`, `filter[granted]`), `GET`        | `member`                                              | —                                                                                                |
| `licenses`                                          | list, `POST` (acquire), `GET`, `PATCH` (`plan`, `status`)  | `member`, product ² / `manage_licenses`               | `license.trial_started`, `.activated`, `.plan_changed`, `.cancelled`, `.reactivated`, `.expired` |
| `product-grants`                                    | list, `POST`, `DELETE`                                     | `manage_products`                                     | `product_grant.created`, `product_grant.deleted`                                                 |
| `oauth-clients`                                     | list, `GET`, `PATCH` (`status: blocked`)                   | `manage_oauth_clients`                                | `oauth_client.registered`, `oauth_client.blocked`                                                |
| `webhook/subscriptions`                             | list, `POST`, `GET`, `PATCH`, `DELETE`, `rotate-secret`    | `manage_webhooks`                                     | `webhook_subscription.created`, `.updated`, `.disabled`, `.deleted`                              |
| `webhook/deliveries`                                | list, `GET`, `redeliver`                                   | `manage_webhooks`                                     | —                                                                                                |
| `authz/check`, `check-bulk`, `lookup-resources`     | `POST`, plain JSON                                         | self, or `view_access`, product                       | —                                                                                                |
| `authz/write-relationships`, `delete-relationships` | `POST`, plain JSON                                         | product principal only                                | —                                                                                                |
| `events`                                            | `GET`, `text/event-stream`, `?types=`                      | audience match                                        | —                                                                                                |
| `events` (intake)                                   | `POST` (one event, from the product's outbox)              | product principal, own event types                    | the event itself                                                                                 |

¹ Also served on the base host for operators, without a tenant (see below).
² A product principal reads the license of its own product.
³ Permissions on the `user` resource. SpiceDB grants them to the user on
themselves and to `manage_users` admins; `create_personal_access_token` is
self only and also needs `tenant#create_personal_access_token`.

Notes:

- Every user is a tenant `member` while active. `role-assignments` grant
  `owner` or `admin` to users or teams; only owners assign `owner`.
  `manage_roles` is derived from `owner`.
- There are no passwords. `POST /auth/sign-ins` sends a one-time 6-digit
  code by email (10 minutes, limited attempts) and always answers
  `code_sent`, so addresses cannot be enumerated. `verify-email-code`
  completes the sign-in, or moves it to `mfa_required` or
  `mfa_enrollment_required`. `verify-mfa` takes an authenticator code or a
  single-use recovery code and sets the session cookie. A sign-in is bound
  to the browser that started it.
- MFA is an authenticator app (TOTP). Users add one under `auth/me/mfa`.
  Recovery codes belong to one app (`auth/me/mfa/{id}/codes`): verifying an
  app generates its codes, removing or resetting it deletes them, and at
  sign-in a recovery code of any of the user's apps is accepted.
  A tenant admin can require MFA for the tenant
  (`settings.security.mfaRequired`), and users without a factor then enrol
  during sign-in. The last factor cannot be removed while MFA is required.
  Sign-in and MFA endpoints accept only a browser session, never a token.
- `POST /organization/users` creates an active user and sends a welcome email;
  `POST /organization/invitations` sends an invitation the user accepts. Accepting signs
  the user in without an email code, because the link proves the address.
  `DELETE /organization/users/{id}` pseudonymises the user (GDPR erasure).
- `PATCH /organization/users/{id}` with `status: deactivated` revokes the user's sessions,
  tokens and consents. Service accounts they own follow the tenant setting
  `serviceAccounts.onOwnerDeactivated` (`suspend`, the default, or `keep`).
- Break-glass accounts are users with `breakGlass: true`. They sign in with
  an email code even where a login connector enforces SSO, always need MFA,
  and their sign-ins carry `breakGlass` in `session.created`.
- `auth/*` is the interaction API behind the platform's login screens; the
  platform still signs browsers in through OIDC against its own provider
  (G-0011 §6.1). The identity engine is not visible in the API.
- `products` is the catalogue: every product configured in
  `fundus.config.yaml` is offered to every tenant, with its plans (id, name,
  trial days, limits; no prices) and what the host needs to load modules
  (manifest URL, version, status `available`, `incompatible` or
  `unreachable`). `filter[licensed]=true` limits it to products whose license
  gives access, `filter[granted]=true` further to the caller's grants.
- **Licenses are self-service** (G-0012 §12). `POST /licenses` with a
  product and an optional plan acquires it at once: `trial` if the plan has
  trial days and the tenant never had a trial of it, else `active`. There is
  one license per tenant and product (`409 license_exists`); an expired one
  is renewed with `PATCH status: active`. `PATCH status: cancelled` keeps
  access until `endsAt` (the trial end for trials), or expires at once
  without one. `suspended` is set and lifted by operators only, and `pending`
  is reserved for a later billing step and never produced in v1.
- While a license is `trial`, `active` or `cancelled`, SpiceDB holds
  `tenant:<t>#licensed_product@product:<slug>`; using a product needs it and
  a grant. When access ends, grants and product data are kept; the license
  gets `dataRetainedUntil` (`licensing.dataRetentionDays`), after which
  `license.data_purge_due` lets products delete the tenant's data.
- `limits` (`seats` and product-specific keys) and `usage.seats` (distinct
  users with an effective grant) are reported, never enforced. A grant needs
  a license of the product in any status (`409 product_not_licensed`).
- `manage_licenses` (acquire, change plan, cancel) is derived from `owner`
  by default, since acquiring commits the tenant; grants stay
  `manage_products`.
- **`organization/*` holds the tenant's directory and access:** users,
  teams, invitations, role assignments and service accounts with their
  credentials. `auth/*` is sign-in and the caller itself.
- **Self-service goes through the user resource.** There is no `me/*` for
  credentials: users manage their own tokens and authorised applications
  under `organization/users/{id}` with their own id (`GET /auth/me` returns
  it), and SpiceDB grants a user these permissions on themselves. The same
  paths let admins review and revoke other users' credentials; no one can
  create a token for someone else. Only MFA stays under `auth/me`, because
  it is session-only and operators, who are not users, have it too.
- An **authorised application** (`authorized-applications`) is one OAuth
  client a user consented to, with what it may access: the products it may
  act in as the user (`access`, since when, last use). Revoking it revokes
  the user's consents for that client in every product, and its tokens.
- **Products deliver their events through the API**, not as a webhook:
  `POST /events` with the product credential of the event's tenant. The
  token gives the event its `tenantId` and `source`; the body carries
  neither. The event id from the outbox is the document `id`, the one
  client-generated id, so a retry with the same id and content returns
  `200` without processing it again (other content: `409`). The type must
  be in the product's namespace and declared in its manifest (`422`).
- Event types follow `<snake_resource>.<past_tense>`; event data carries ids
  only.

### Operator operations (base host, operator session)

| Resource                          | Operations                                  | Events                                                |
| --------------------------------- | ------------------------------------------- | ----------------------------------------------------- |
| `tenants`                         | list, `POST` (`multi` only), `GET`, `PATCH` | `tenant.created`, `tenant.updated`                    |
| `tenants/{id}/reset-owner-access` | `POST`                                      | `tenant.owner_access_reset` (also sent to the tenant) |
| `tenants/{id}/licenses`           | list, `POST` (give), `GET`, `PATCH`         | `license.*` (also sent to the tenant)                 |

- **No operator management.** Operators are the email addresses in
  `platform.operators` of `fundus.config.yaml`; there is no `operators`
  resource. Removing an address ends its sessions.
- **Operators sign in with the same API.** The paths marked ¹ above are
  served on the base host too. `POST /auth/sign-ins` with
  `principalType: operator` signs in an operator and sets the operator
  session cookie: the email must be listed in `platform.operators`, MFA is
  always required,
  and events carry the prefix `operator_` (`operator_session.created`,
  `operator_sign_in.failed`). There is no tenant `invitations/accept` there.
- `reset-owner-access` deletes the MFA factors and recovery codes of the
  named owner and revokes their sessions, or invites the address as a new
  owner if no user has it.
- `tenants` is the same resource as the tenant's own `tenant`; operators
  change only `name` and `status`, and tenant admins never change `status`.
- A license is always bound to a tenant, so operators reach it under
  `tenants/{id}`; there is no cross-tenant license list. It is the same
  `licenses` resource the tenant sees; only operators write `trialEndsAt`,
  `endsAt` and `limits`.
- Operators give a tenant a license (`source: operator`, for example free of
  charge or for a fixed term with `endsAt`), change its plan, `limits`,
  `trialEndsAt` or `endsAt` (`license.updated`), and suspend it or
  lift the suspension (`license.suspended`, `.unsuspended`). There is
  no approval step and no per-tenant catalogue.
- There is no operator `products` resource: the configured products are in
  `fundus.config.yaml`, and no operator use case needs them through the API.

In `single` mode, `POST /tenants` is refused; the one tenant acquires its
products itself, exactly as in `multi` mode.

### Outside `/api`

| Path                                           | What                                                   |
| ---------------------------------------------- | ------------------------------------------------------ |
| `/.well-known/openid-configuration`            | OIDC discovery of the tenant issuer                    |
| `/.well-known/oauth-authorization-server`      | OAuth Authorization Server Metadata (RFC 8414)         |
| `/.well-known/oauth-protected-resource/<path>` | Protected Resource Metadata (RFC 9728)                 |
| `/oauth/authorize`, `/oauth/token`             | authorization code + PKCE, refresh, client credentials |
| `/oauth/register`, `/oauth/revoke`             | Dynamic Client Registration, revocation                |
| `/oauth/jwks`                                  | keys of the product JWT and ID tokens                  |
| `/oidc/*`                                      | OIDC endpoints of the platform's own provider          |
| `/consent`                                     | consent screen (part of `module-platform`)             |
| `/health/live`, `/health/ready`, `/version`    | health and version                                     |

### Later in v1.x

Notifications (`auth/me/notifications`), cross-product settings beyond `tenant`,
the plugin slot registry, tenant sign-up for `multi`, custom domains and
custom platform roles.

## Consequences

- `@fundusstack/platform-sdk` and `module-platform` are built against the
  OpenAPI documents before `service-platform` exists; the documents are the
  review surface for this API.
- Once `service-platform` generates its OpenAPI from zod, CI fails when the
  generated documents differ from the committed ones; from then on they are
  generated.
- New resources in v1.x are additions; renaming or removing a resource or
  attribute needs `/v2`.

## Alternatives considered

- **All G-0011 §9 features in v1:** complete, but delays the first product for
  features it does not need.
- **Invitation acceptance with the token in the path**
  (`/invitations/{token}/accept`): shorter, but tokens end up in access logs.
- **A separate operator document and origin** (the earlier design): a
  clearer split, but two documents to keep in step for one platform; the
  operator operations are few and share `tenants`, `licenses` and sign-in.
- **Acquiring as a command** (`POST /products/{slug}/acquire`): reads well,
  but a license is a resource with its own lifecycle, and creating it is a
  `POST` of that resource.
- **A separate catalogue resource next to `products`:** a cleaner split, but
  two lists of the same products; plans and the `license` relationship on
  `products` cover the catalogue.
- **Sign-in as one `POST /auth/sessions` with all factors:** fewer calls, but
  the client cannot know which step comes next; a `sign-ins` resource makes
  each step and its state explicit.
