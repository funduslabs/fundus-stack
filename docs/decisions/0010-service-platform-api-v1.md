# 0010: service-platform API v1

- Status: accepted
- Date: 2026-11-29
- Amended by: [G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md) (`openapi/v1.yaml` is replaced by the snapshot `openapi/v1.json` that Nitro produces from the route metadata)
- Builds on: [G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md), [G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md)

Contract: [`apps/service-platform/openapi/v1.json`](../../apps/service-platform/openapi/v1.json),
one document for tenant origins and the base host, the OAuth 2.1 and OIDC
endpoints included. It is the snapshot of the service's `/_openapi.json`,
which Nitro builds from the route metadata (G-0013); it replaced the
hand-written `openapi/v1.yaml` once every operation was a Nitro route. Diagrams: [G-0012 board](https://github.com/funduslabs/workspace/blob/main/docs/decisions/assets/G-0012-platform-access-model.html).

## Context

G-0012 fixed the style, credentials and access model of every API. This ADR
fixes which resources `service-platform` offers in v1. v1 is the slice that
lets `mcp-gateway` be built end to end; the other platform features of G-0011
§9 follow in v1.x without breaking changes.

## Decision

One API, `/api/platform/v1`, for every principal (G-0012 §2). On a tenant
origin the tenant comes from the host. On the base host there is no tenant:
operators sign in and use the operator operations there.

**Organization and tenant.** For operators an organization is a tenant;
the customer only has an organization. Every path, resource type,
description and event a tenant's users see says organization
(`/organization`, type `organizations`, `organization.updated`). The
operator operations, internal contracts and identifiers keep tenant
(`/tenants`, type `tenants`, `tenantId` in tokens and events, the SpiceDB
definition `tenant`).

### Tenant operations

| Resource                                                                     | Operations                                                                                  | Permission                                                | Events                                                                                           |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `organization` (singleton: name, locale, settings)                           | `GET`, `PATCH` (incl. `settings.security.mfaRequired`)                                      | `member` / `manage_organization`                          | `organization.updated`                                                                           |
| `auth/me`                                                                    | `GET` (`include=roles,permissions,effectivePermissions`)                                    | self                                                      | —                                                                                                |
| `auth/sign-ins` ¹                                                            | `POST`, `verify-email-code`, `enroll-mfa`, `verify-mfa`                                     | public (bound to the browser)                             | `session.created`, `sign_in.failed`, `mfa_factor.activated`                                      |
| `auth/sign-ins/{id}` ¹                                                       | `GET` (state), `resend-code`                                                                | public (bound to the browser)                             | —                                                                                                |
| `auth/sessions/current` ¹                                                    | `GET`, `DELETE`                                                                             | self                                                      | `session.revoked`                                                                                |
| `auth/sessions/current/reauthenticate`                                       | `POST` (authenticator or recovery code)                                                     | self (session only)                                       | `session.reauthenticated`, `session.reauthentication_failed`                                     |
| `auth/invitations/accept`                                                    | `POST` (returns a sign-in)                                                                  | public (token in the body)                                | `user.created`, `session.created`                                                                |
| `organization/users`                                                         | list, `POST`, `GET`, `PATCH` (incl. `status`), `DELETE`                                     | `view_directory` / `manage_users`                         | `user.created`, `user.updated`, `user.deactivated`, `user.reactivated`, `user.deleted`           |
| `organization/users/{id}/tokens`                                             | list, `POST` (self only), `DELETE`                                                          | `user#view_credentials` / `user#manage_credentials` ³     | `token.created`, `token.revoked`                                                                 |
| `organization/users/{id}/applications`                                       | list, `GET`, `DELETE`                                                                       | `user#view_credentials` / `user#manage_credentials` ³     | `authorized_application.revoked`                                                                 |
| `organization/users/{id}/sessions`                                           | list, `DELETE` (all but the caller's), `DELETE {sessionId}`                                 | `user#view_credentials` / `user#manage_credentials` ³     | `session.revoked`                                                                                |
| `organization/users/{id}/mfa`                                                | list, `POST`, `verify`, `DELETE`                                                            | self (session only); list also `manage_users`             | `mfa_factor.created`, `.activated`, `.deleted`                                                   |
| `organization/users/{id}/mfa/{mfaId}/codes`                                  | `GET` (count), `POST` (regenerate)                                                          | self (session only)                                       | `recovery_codes.generated`                                                                       |
| `organization/users/{id}/mfa/{mfaId}/reset`                                  | `POST`                                                                                      | `manage_users` ⁴                                          | `user.mfa_reset`                                                                                 |
| `organization/teams` (with `parent`)                                         | list, `POST`, `GET`, `PATCH`, `DELETE`                                                      | `view_directory` / `manage_teams`                         | `team.created`, `team.updated`, `team.deleted`                                                   |
| `organization/teams/{id}/relationships/members`                              | `GET`, `POST`, `DELETE` (users, service accounts)                                           | `manage_teams`                                            | `team.member_added`, `team.member_removed`                                                       |
| `organization/invitations`                                                   | list, `POST`, `GET`, `PATCH` (`status: revoked`), `resend`                                  | `manage_users`                                            | `user.invited`, `invitation.revoked`, `invitation.resent`                                        |
| `organization/roles` (built-in `owner`, `admin`, `member`, and custom)       | list, `POST`, `GET`, `PATCH`, `DELETE`                                                      | `view_access` / `manage_access` ⁴                         | `role.created`, `role.updated`, `role.deleted`                                                   |
| `organization/roles/{id}/relationships/assignees`                            | `GET` (linkage, read-only)                                                                  | `view_access`                                             | —                                                                                                |
| `organization/permissions` (catalogue)                                       | list, `GET`, `relationships/assignees`                                                      | `member` / `view_access`                                  | —                                                                                                |
| `organization/{users,teams,service-accounts}/{id}/relationships/roles`       | `GET`, `POST`, `DELETE`                                                                     | `view_access` / `manage_access` ⁴                         | `role.assigned`, `role.unassigned`                                                               |
| `organization/{users,teams,service-accounts}/{id}/relationships/permissions` | `GET`, `POST`, `DELETE`                                                                     | `view_access` / `manage_access` ⁴                         | `permission.assigned`, `permission.unassigned`                                                   |
| `organization/service-accounts`                                              | list, `POST`, `GET`, `PATCH` (incl. `status`), `DELETE`                                     | `manage_service_accounts`                                 | `service_account.created`, `.updated`, `.suspended`, `.deleted`                                  |
| `organization/service-accounts/{id}/tokens`                                  | list, `POST`, `DELETE`                                                                      | `manage_service_accounts`                                 | `token.created`, `token.revoked`                                                                 |
| `organization/applications`                                                  | list, `GET`, `PATCH` (`status: blocked`, `active`)                                          | `manage_applications`                                     | `application.registered`, `.blocked`, `.unblocked`                                               |
| `organization/products` (catalogue: plans, `license`)                        | list (`filter[licensed]`, `filter[usable]`), `GET`                                          | `member`                                                  | —                                                                                                |
| `organization/licenses`                                                      | list, `POST` (acquire), `GET`, `PATCH` (`plan`, `status`)                                   | `member`, product ² / `manage_licenses`                   | `license.trial_started`, `.activated`, `.plan_changed`, `.cancelled`, `.reactivated`, `.expired` |
| `webhook/subscriptions`                                                      | list, `POST`, `GET`, `PATCH`, `DELETE`, `rotate-secret`                                     | `manage_webhooks`                                         | `webhook_subscription.created`, `.updated`, `.disabled`, `.deleted`                              |
| `webhook/deliveries`                                                         | list, `GET`, `redeliver`                                                                    | `manage_webhooks`                                         | —                                                                                                |
| `authz/evaluations`                                                          | `POST` (1–500 checks), plain JSON                                                           | self, or `view_access`, product                           | —                                                                                                |
| `authz/resources`                                                            | list (`filter[type]`, `filter[permission]`, `filter[subject]`), plain JSON                  | self, or `view_access`, product                           | —                                                                                                |
| `authz/relationships`                                                        | list, `PATCH` (atomic batch: `touch`, `create`, `delete`), `DELETE` (by filter), plain JSON | product principal, own namespace; list also `view_access` | —                                                                                                |
| `events`                                                                     | `GET`, `text/event-stream`, `?types=`                                                       | audience match                                            | —                                                                                                |
| `events` (intake)                                                            | `POST` (one event, from the product's outbox)                                               | product principal, own event types                        | the event itself                                                                                 |

¹ Also served on the base host for operators, without a tenant (see below).
² A product principal reads the license of its own product.
³ Permissions on the `user` resource. SpiceDB grants them to the user on
themselves and to `manage_users` admins; `create_personal_access_token` is
self only and also needs `platform.create_personal_access_token`.
⁴ The caller must also hold every permission the change confers or touches
(`403 permission_not_held`); only owners assign `owner` or reset an owner's MFA.

Notes:

- **Roles and permissions** (G-0012 §6.6). A permission is a boolean,
  tenant-wide right with the id `<namespace>.<name>`: the platform's own
  (`platform.manage_users`; the table names them without the prefix) and,
  for every configured product, `<namespace>.use` plus the permissions its
  manifest declares (`mcp_gateway.use`). `organization/permissions` is the
  read-only catalogue. A role is a named set of permissions. Roles and
  permissions are given to users, teams and service accounts through the
  subject's `relationships/roles` and `relationships/permissions`;
  everything is additive and there are no denials. On a team, the linkage
  `meta.includeSubteams` decides whether the members of its subteams, at
  any depth, gain it too. SpiceDB evaluates the result; `effectivePermissions`
  on users and service accounts shows it.
- Built-in roles: `owner` holds every permission and cannot be changed;
  `admin` (every platform permission except `manage_licenses`) and `member`
  (`view_directory`, `create_personal_access_token`) can change their
  permissions but cannot be renamed or deleted. Every active user holds
  `member`; service accounts hold only what they are given. Custom roles are
  created freely. The last owner cannot be removed (`409 last_owner`).
- No escalation: assigning a role or permission, or changing a role, needs
  `manage_access` and every permission it confers (`403
  permission_not_held`). So an admin cannot make anyone an owner, and only
  someone who uses a product can let others use it.
- Teams form a tree through `parent` (`409 team_cycle`); a team with
  subteams cannot be deleted (`409 team_has_subteams`).
- There are no passwords. `POST /auth/sign-ins` sends a one-time 6-digit
  code by email (10 minutes, limited attempts) and always answers
  `code_sent`, so addresses cannot be enumerated. `verify-email-code`
  completes the sign-in, or moves it to `mfa_required` or
  `mfa_enrollment_required`. `verify-mfa` takes an authenticator code or a
  single-use recovery code and sets the session cookie. A sign-in is bound
  to the browser that started it.
- MFA is an authenticator app (TOTP). Users add one under
  `organization/users/{id}/mfa` with their own id. Recovery codes belong to
  one app (`organization/users/{id}/mfa/{mfaId}/codes`): verifying an
  app generates its codes, removing or resetting it deletes them, and at
  sign-in a recovery code of any of the user's apps is accepted.
  A tenant admin can require MFA for the tenant
  (`settings.security.mfaRequired`), and users without a factor then enrol
  during sign-in. The last factor cannot be removed while MFA is required.
  Sign-in and MFA endpoints accept only a browser session, never a token.
- **Step-up for MFA changes.** Adding an app while another is active,
  removing an active app and regenerating recovery codes need a session whose
  `authenticatedAt` is at most 10 minutes old (`403
  reauthentication_required`): a sign-in with a factor, or
  `POST /auth/sessions/current/reauthenticate`. A hijacked session cannot
  remove the second factor or read out new recovery codes.
- **Provisioning (SCIM).** Users and teams carry `externalId` (unique per
  organization, `filter[externalId]`) and `managedBy` (`null` or the
  connector id). Fields a connector maintains are locked
  (`409 managed_externally`): users' `email`, `displayName`, `status`,
  `externalId`, and their deletion; teams' `name`, `description`,
  `externalId`, user members, and their deletion. Admins release an object
  with `managedBy: null`.
- `POST /organization/users` creates an active user and sends a welcome email
  (`meta.sendWelcomeEmail: false` suppresses it); it and
  `POST /organization/invitations` accept `relationships.roles` and
  `relationships.teams`, checked like the separate assignments;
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
  gives access, `filter[usable]=true` further to products whose `use` the
  caller holds.
- **Licenses are self-service** (G-0012 §12). `POST /organization/licenses` with a
  product and an optional plan acquires it at once: `trial` if the plan has
  trial days and the tenant never had a trial of it, else `active`. There is
  one license per tenant and product (`409 license_exists`); an expired one
  is renewed with `PATCH status: active`. `PATCH status: cancelled` keeps
  access until `endsAt` (the trial end for trials), or expires at once
  without one. `suspended` is set and lifted by operators only, and `pending`
  is reserved for a later billing step and never produced in v1.
- While a license is `trial`, `active` or `cancelled`, SpiceDB holds
  `tenant:<t>#licensed_product@product:<slug>`; using a product needs it and
  the permission `<namespace>.use`. When access ends, assignments and product
  data are kept; the license
  gets `dataRetainedUntil` (`licensing.dataRetentionDays`), after which
  `license.data_purge_due` lets products delete the tenant's data.
- `limits` (`seats` and product-specific keys) and `usage.seats` (distinct
  active users who hold `<namespace>.use`) are reported, never enforced.
  Assigning a product's permissions needs a license of the product in any
  status (`409 product_not_licensed`).
- `manage_licenses` (acquire, change plan, cancel) is held by `owner` only
  by default, since acquiring commits the tenant; who uses a product is the
  product's `use` permission.
- **`organization/*` holds the tenant's directory and access:** users,
  teams, invitations, roles and permissions, service accounts with their
  credentials, applications, and the products the organization is offered
  and its licenses. `auth/*` is sign-in and the caller itself.
- **Self-service goes through the user resource.** There is no `me/*` for
  credentials: users manage their own tokens and authorised applications
  under `organization/users/{id}` with their own id (`GET /auth/me` returns
  it), and SpiceDB grants a user these permissions on themselves. The same
  paths let admins review and revoke other users' credentials; no one can
  create a token or add an authenticator app for someone else. MFA lives
  there too (session only); `GET /auth/me` is the only `me` path, to resolve
  the caller's id.
- **Operators have no MFA self-service.** They enrol during sign-in
  (`enroll-mfa`) and cannot remove their last factor; an operator who lost
  device and recovery codes is reset on the installation (G-0012 §3.4).
- **Applications** are OAuth clients, named for what admins and users see
  (Claude, Cursor, an own agent). Both levels use the name:
  `organization/applications` (type `applications`) is the tenant-wide
  registration, which applications create themselves at `/auth/oauth/register`
  and admins can block for everyone; `organization/users/{id}/applications`
  (type `authorized-applications`) is one user's authorisation of an
  application, with what it may access: the products it may act in as the
  user (`access`, since when, last use). Revoking it revokes the user's
  consents for that application in every product, and its tokens. The
  OAuth protocol endpoints keep the standard terms (`client_id`).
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
- `tenants/{id}` and the organization's own `organization` are the same
  record with the same id, shown as two resource types: `tenants` with the
  operator fields (`status` writable, `ownerEmail` on create), and
  `organizations` without them. Operators change only `name` and
  `status`; the organization's admins never change `status`.
- A license is always bound to a tenant, so operators reach it under
  `tenants/{id}`; there is no cross-tenant license list. It is the same
  `licenses` resource the organization sees; only operators write `trialEndsAt`,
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

| Path                                           | What                                           |
| ---------------------------------------------- | ---------------------------------------------- |
| `/.well-known/openid-configuration`            | OIDC discovery of the tenant issuer            |
| `/.well-known/oauth-authorization-server`      | OAuth Authorization Server Metadata (RFC 8414) |
| `/.well-known/oauth-protected-resource/<path>` | Protected Resource Metadata (RFC 9728)         |
| `/oidc/*`                                      | OIDC endpoints of the platform's own provider  |
| `/consent`                                     | consent screen (part of `module-platform`)     |
| `/health/live`, `/health/ready`, `/version`    | health and version                             |

**OAuth 2.1 and OIDC are part of the platform API** under
`/api/platform/v1/auth/oauth/*` (tags `oauth`, `oidc`), next to the
sign-in API they build on; they follow their RFCs instead of JSON:API.
Only the discovery documents stay at the host root, where RFC 8414,
RFC 9728 and OpenID Connect Discovery require them for the issuer
`https://<tenant-host>/`:

| Path                                       | What                                                    |
| ------------------------------------------ | ------------------------------------------------------- |
| `auth/oauth/authorize`, `auth/oauth/token` | authorization code + PKCE, refresh, client credentials  |
| `auth/oauth/register`, `auth/oauth/revoke` | Dynamic Client Registration, revocation                 |
| `auth/oauth/jwks`                          | keys of the product JWT, product credentials, ID tokens |
| `auth/oauth/userinfo`                      | OIDC UserInfo for sign-in with Fundus                   |

They serve three uses of one authorization server: clients acting as a
user in a product (`resource` = the product URL), **sign-in with Fundus**
(`scope=openid` without `resource`: ID token and `userinfo`, independent of
products, licenses and `<namespace>.use`, with a consent per user and
application), and **product credentials** (`client_credentials`, the tenant
named as `resource=urn:fundus:tenant:<tenantId>`, a five-minute JWT with
`aud: platform`; `invalid_target` for a tenant without a license of the
product).

### Later in v1.x

Notifications (`organization/users/{id}/notifications`), cross-product settings beyond `organization`,
the plugin slot registry, tenant sign-up for `multi`, and custom
domains.

## Consequences

- `@fundusstack/platform-sdk` and `module-platform` are built against the
  OpenAPI documents before `service-platform` exists; the documents are the
  review surface for this API.
- Once every operation is a Nitro route of `service-platform`, its
  `/_openapi.json` is exported to `openapi/v1.json`, the first export is
  reviewed against `v1.yaml`, and `v1.yaml` is removed. From then on CI
  fails when the export differs from the committed snapshot (G-0013 §1).
- Nitro cannot express per-operation `servers`, so the tenant origin and
  the base host are told apart in the descriptions, not in `servers`.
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
- **Assignment resources** (`role-assignments`, `product-grants`, the
  earlier design): one place to list every assignment, but two concepts for
  the same thing and fixed `owner`/`admin` roles; linkage on the subject
  makes "using a product" an ordinary permission.
- **Subteams always inheriting:** simpler, but an organisation chart is not
  always an access chart; the per-assignment `includeSubteams` lets a parent
  team's role stop at its own members.
- **Denials (negative permissions):** finer control, but evaluation order
  and surprises; additive booleans stay predictable and map directly to
  SpiceDB unions.
- **Sign-in as one `POST /auth/sessions` with all factors:** fewer calls, but
  the client cannot know which step comes next; a `sign-ins` resource makes
  each step and its state explicit.
