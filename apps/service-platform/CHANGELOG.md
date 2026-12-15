# @fundusstack/service-platform

## 0.5.0

### Minor Changes

- f668fa6: **Breaking:** the authorisation API and the acceptance of invitations speak
  JSON:API (`application/vnd.api+json`), errors included.

  - `POST /authz/evaluations` reads and returns one `evaluations` resource, with
    `attributes.checks` and `attributes.results`.
  - `PATCH /authz/relationships` is now `POST /authz/relationship-updates`
    (`createRelationshipUpdate`): one `relationship-updates` resource with
    `attributes.updates`, answered `201` with `Fundus-ZedToken`.
  - `GET /authz/relationships` and `GET /authz/resources` answer resources with
    the full cursor pagination profile; `page[size]` defaults to 50 and is at
    most 200.
  - `POST /auth/invitations/accept` reads an `invitation-acceptances` document
    and accepts `Idempotency-Key`; a retry with the same key is `409`.

  The methods of `@funduslabs/platform-sdk` keep their signatures; `pageSize` of
  `authz.listResources` and `authz.listRelationships` is at most 200. The fake
  platform of `@funduslabs/testing` serves the same API.

- a94faa9: **Breaking:** stored secrets are envelope encrypted with a data key per
  tenant. `platform.mfa.encryptionKeys`, `platform.webhooks.encryptionKeys` and
  `platform.signingKeys.encryptionKeys` are replaced by `platform.keyManagement`
  (a master key file, or OpenBao or HashiCorp Vault transit); the chart's Secret
  holds `master-key` instead of the three keys, and the compose setup
  `PLATFORM_MASTER_KEY`. Secrets written before are not read: recreate the
  database.
- 6396f65: **Breaking:** the session cookies are named `__Host-fundus_session` and
  `__Host-fundus_operator_session`, and the operator cookie is `SameSite=Lax`
  like the user cookie. Cookies under the old names are not read: users and
  operators sign in again.
- c20c39f: The platform publishes its OpenAPI document at
  `GET /.well-known/fundus-openapi/v1`, and every operation that implements a
  protocol instead of JSON:API declares it in `x-fundus-protocol`.
- edb8908: Events take the plain webhook envelope: `id`, `type`, `tenantId`, `occurredAt`, `actor`, `data` and an
  optional `audience`.

  Breaking:

  - `FundusEvent`, `createEvent`, `source` and `Actor.displayName`/`pseudonymous` are gone; use
    `EventEnvelope`. An actor has `type` (`user`, `service_account`, `operator`, `system`), `id` (not for
    `system`) and `act`; a pseudonym is recognised by its `psn_` id.
  - Every event type is `<slug>.<resource>.<event>`: the platform's start with `platform.`
    (`platform.user.deleted`), and `POST /events` accepts only types that start with the sending product's slug.
    Webhook subscribers in `fundus.config.yaml` need the new names; stored tenant subscriptions are migrated.
  - `POST /events` refuses any other member of the actor. `platform.tenant.created` has no `slug` in `data`,
    `platform.tenant.owner_access_reset` no `reason`.
  - `defineOutbox` takes no `source`; `createPseudonymizer` takes `slug` instead of `eventPrefix` and `source`,
    and emits `<slug>.pseudonym.reidentified`.

- c6b048d: **Breaking:** every resource id is a UUIDv7 instead of a prefixed id such as
  `usr_…` (§ 8.7 (1)). Products and permissions keep their declared names.

  - `core`: `createUuidV7()` and `isUuid()` replace `createId()` and `idPrefix()`.
  - `service-platform`: ids are `format: uuid`, the columns are `uuid`. The ids
    of an existing installation are not converted: the migration fails on a
    database that holds them, so create the database anew.
  - `service-platform`: `platform.token.revoked` names the `principalType` of an
    API or personal access token.
  - `events-server`: `outboxTableSql` creates `tenant_id` and `id` as `uuid`, and
    the dispatcher expects these types. Change the columns of an existing outbox
    table, and write its tenant policy as
    `tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid`.
  - `platform-sdk`: resource ids and tenant ids have to be UUIDs.

- 2512fa7: The service manifest is served at `/.well-known/fundus-manifest` and takes the reduced format: `slug`,
  `requiredPlatformVersion`, `name`, `description`, `permissions` with `title` and `description`, `schema`,
  `notifications` with templates and `oauthResources`. A product whose manifest cannot be fetched stays in use
  with the last valid one, and the owner and the admins read why a product is off as `statusReason`.

  Breaking:

  - The contract suite of `@funduslabs/testing` requires the manifest at `/.well-known/fundus-manifest`.
  - In the types of `@funduslabs/manifest`, `id` is now `slug` and a permission's `label` is `title`;
    `manifestVersion`, `version`, `eventPrefix` and `module` are optional.

  The platform still accepts the earlier names, the earlier members and `/fundus-manifest.json`.

### Patch Changes

- 37572e9: The host app is renamed from `module-platform` to `app-platform` and has its own
  image, which serves its build as static files. The image `fundus-platform` still
  serves the host page; the variable naming its directory is now
  `FUNDUS_APP_PLATFORM_DIR` (before `FUNDUS_MODULE_PLATFORM_DIR`).
- 593e629: The purge of expired sessions and sign-ins deletes them for all tenants in one transaction instead of one per tenant, so it takes no longer with more tenants. New row-level security policies on `identity_session` and `identity_sign_in` let it read and delete them.
- Updated dependencies [f668fa6]
- Updated dependencies [1681358]
- Updated dependencies [a94faa9]
- Updated dependencies [edb8908]
- Updated dependencies [9624b2d]
- Updated dependencies [c6b048d]
- Updated dependencies [2512fa7]
  - @funduslabs/events-server@0.3.0
  - @funduslabs/core@0.2.0
  - @funduslabs/manifest@0.4.0
  - @funduslabs/secrets@0.4.0
  - @funduslabs/server@0.7.1
  - @funduslabs/authz@0.2.1
  - @funduslabs/config@0.1.2

## 0.4.0

### Minor Changes

- f53eebc: **Breaking.** The platform no longer accepts `client_secret` in the request body. The generated types drop
  `client_secret` from the token and revocation requests and add `client_assertion_type` and `client_assertion`.
  Applications register `client_secret_basic` or `private_key_jwt` (with `jwks` or `jwks_uri`) instead of
  `client_secret_post`.
- 17850f6: Permission ids are `<slug>.<name>` (`mcp-gateway.use`, before `mcp_gateway.use`), and the `namespace` of a permission is the slug. SpiceDB names are unchanged (`mcp_gateway_use`); `@funduslabs/authz` translates with `spiceDbPermissionNameOf`, and stored roles and assignments are migrated. Evaluations accept ids besides SpiceDB names. New platform permissions, held by owners only until assigned: `platform.manage_modules`, `platform.develop_modules` and `platform.manage_services`.
- 87950ac: Products are enabled per tenant instead of licensed. A product is either enabled for a tenant or not, without plans, trials, limits or end dates; a product that is not enabled answers `404` (exactly like one that does not exist) and none of its permissions is granted, also to the owner and to other services.

  - `service-platform`: the table `registry_enabled_product` replaces `registry_license` (a migration turns every license that gives access into an enabled product and drops the rest). A platform without `platform.operators` enables every installed product for every tenant at each start (`product.enabled`). The endpoints `/organization/licenses` and `/tenants/{id}/licenses`, the license sweeper with its policy and the nine `license.*` events are gone; so are `platform.licensing`, `platform.durations.licenseSweep` and `plans` and `defaultPlan` of a product (a leftover key stops the start). The proxy and the module files answer `404` instead of `403 product_not_licensed`; `409 product_not_licensed` of the permission assignments is `409 product_not_enabled`. `GET /organization/products` returns `enabled` for each product, all products to the owner and the admins and only the usable ones to everybody else, with `filter[enabled]` instead of `filter[licensed]` and no `include`. A product that is not enabled still receives the platform's `user.deleted` (it keeps its data for a while) and no other event. Operators have no endpoint to enable or disable a single product until the operator endpoints are built.
  - `authz`: the SpiceDB relation `licensed_<namespace>` of `tenant` is `enabled_<namespace>`.
  - `platform-sdk`: `licenses`, `License`, `LicenseFilter`, `LicensesResource`, `useLicense` and `useLicenses` are gone, with the license operations of the generated types.
  - `testing`: the fake platform and its steps know a product that is enabled or not instead of a license (`addOrganization(enabled)`, `setProductEnabled`, `isProductEnabled`); its proxy answers `404` for a product that is not enabled.
  - `pseudonymization`: the documentation no longer names the removed license event.
  - `module-platform`: the products page shows each product as enabled or not enabled, read-only.

- 5128b5d: **Breaking:** every JWT that authenticates a call to a service is now an RFC 9068 access token.

  - The header `typ` is `at+jwt`, the claim `client_id` is required and the claim `principalType` is gone. The verifier of `@funduslabs/server` refuses the old shape, so products upgrade together with the platform.
  - A product credential is valid 60 seconds instead of 300.
  - `PlatformCaller` is `{ sub, tenantId, act?, clientId }`. `principal`, `actingClientId`, `token`, `tokenId` and `issuedAt` are gone; a product that still forwards the JWT reads it from the `Authorization` header.
  - The application of an OAuth access token is `client_id` and no longer `act`.
  - `PlatformIssuers.operatorIssuer` lets a verifier accept the JWT of an operator, which has no `tenantId`.

- 6b5a0f0: Writes with a session cookie are refused with `403` `forbidden` unless their `Origin` header names the requested host, over HTTPS, or over HTTP on a loopback name. Clients that send a session cookie from outside a browser must send `Origin`. `pnpm dev` of the host names the platform's origin on its proxied writes.

### Patch Changes

- Updated dependencies [17850f6]
- Updated dependencies [87950ac]
- Updated dependencies [5128b5d]
  - @funduslabs/authz@0.2.0
  - @funduslabs/manifest@0.3.1
  - @funduslabs/server@0.7.0
  - @funduslabs/events-server@0.2.4

## 0.3.0

### Minor Changes

- abf8a66: Organizations no longer manage their own licenses: only operators give, change and end them (`/tenants/{id}/licenses`). `POST /organization/licenses` and `PATCH /organization/licenses/{id}` are gone, and so is the permission `platform.manage_licenses`; a migration removes it from every role, and the platform deletes its SpiceDB relationships before it writes the new schema. License events go to the holders of `platform.manage_organization`. The platform SDK's OpenAPI types lose the two operations. In the console, "Products and licenses" is read-only and shown to those who manage the organization: no acquiring, plan changes, cancelling or renewing.
- ac6d715: New optional `licensing.salesEmail` in `fundus.config.yaml`: where organizations ask for a license. `GET /organization/products` returns it as `meta.salesEmail` when set.
- f92a536: `GET /organization/products` gives each product the caller may use the `commands` of its manifest whose permission the caller holds, with paths below `/<slug>`, in the same SpiceDB bulk check as navigation and slot fills (new OpenAPI component `ProductCommand`).
- 29e4a1d: There is no tenancy mode any more: one tenant or many is data. Every tenant stores its full address (`tenancy_tenant.host`, unique, `host` or `host:port`), and the tenant of a request is the one whose address is the `Host` header. The setting `platform.tenancy.mode` and `platform.baseUrl` are gone; `platform.operatorAddress` is the domain of its own where operators sign in and manage tenants, and `404` everywhere while it or `platform.operators` is not set; `platform.baseDomain` only completes the first part an operator enters (`POST /tenants` takes an optional `host`). The issuer of a tenant is `https://<tenant-host>/`. The migration gives existing tenants the placeholder address `<slug>.invalid`; set their real address in the database before they are served again. The server variable `baseHost` of the OpenAPI document is now `operatorHost`. The Helm chart and the Compose setup drop the mode and `baseUrl`: the chart takes `ingress.hosts` and `config.platform.operatorAddress`.

  Breaking in `@funduslabs/server`: `PlatformIssuers` is now `{ issuerOf(tenantId) }` instead of `{ mode, baseUrl }`, `PlatformJwtVerifierInput.platformUrl` is required, and the verifier accepts a token only when its `iss` is the issuer of the tenant that `tenantId` names.

  Known gaps: `@funduslabs/platform-sdk` still sends a tenant's API calls only to an issuer on the host of `platformUrl` or one subdomain below it, so a tenant at an unrelated address needs a follow-up in the SDK. The `iss` of a tenant is built with the scheme the request arrived with, as it was in `multi` mode.

### Patch Changes

- Updated dependencies [859bd0d]
- Updated dependencies [29e4a1d]
  - @funduslabs/manifest@0.3.0
  - @funduslabs/server@0.6.0
  - @funduslabs/events-server@0.2.3

## 0.2.3

### Patch Changes

- 5447ea6: The host page no longer logs Content Security Policy violations. Each answer of the page carries a fresh nonce in `style-src` and in `<meta property="csp-nonce">`; the host hands it to the style elements that Radix's scroll lock adds when a dialog opens, so the lock works again. sonner no longer injects its CSS at runtime (a pnpm patch); the host loads the same rules from `sonner/dist/styles.css`. Inline style attributes stay blocked; the policy has no `'unsafe-inline'`.

## 0.2.2

### Patch Changes

- f8e3151: `module-platform` gets the screens the platform sends browsers to (ADR G-0012 §3.3, §7.5; ADR 0014): `/sign-in` on the `LoginScreen` steps (email code, authenticator code or first enrolment with recovery codes, back to a same-origin `returnTo`; with a session it continues at once unless `prompt=login`), the OAuth consent screen `/consent`, accepting an invitation at `/invitations/accept`, and "My applications" (`/account/applications`) to list and revoke authorised applications. Any console address without a session shows the sign-in and returns to it. English and German.

  `service-platform` tests them end to end in Chromium (Playwright): an MCP client's authorization code flow with PKCE through sign-in (code from Mailpit) and consent to the code exchange, a second run that skips the sign-in, denial, MFA, invitation with enrolment, and revocation.

  `service-platform` closes the server prerequisites of ADR 0014 §6.2–6.4 for these screens: `verify-email-code` runs the hash check for every address, so its timing does not reveal whether an address can sign in; enrolling again during a sign-in (after a reload) replaces the pending authenticator app (`mfa_factor.deleted`), so the user can add another app later; the host page sets a `fundus_browser` cookie before the first sign-in request, and the idempotency scope of public operations includes it, so a retried answer goes back only to the browser that sent it; `verify-email-code`, `enroll-mfa` and `verify-mfa` keep no response for an `Idempotency-Key` (a retry is `409`), and sign-in answers carry `Cache-Control: no-store`. `authorize` sends a session older than `max_age` to the sign-in with `prompt=login` and repeats the request without `max_age` afterwards (the ID token's `auth_time` tells the client when the user signed in), so `max_age=0` does not loop; `prompt=consent` is kept.

- 97d2a97: `addTeamMembers` enforces no escalation (ADR G-0012 §6.6): the caller must hold every permission the team confers on its members, its own roles and permissions and those of the teams above it given with `includeSubteams`, and be an owner when that includes the owner role (`403` `permission_not_held`).
- Updated dependencies [03ce4e5]
  - @funduslabs/server@0.5.0
  - @funduslabs/events-server@0.2.2

## 0.2.1

### Patch Changes

- Bundles the new versions of `@funduslabs/api-client`, `@funduslabs/platform-sdk`.

## 0.2.0

### Minor Changes

- 0512a3a: `module-platform`, the Module Federation host (ADR G-0011 §4, ADR G-0016): after sign-in it reads the session and the products the user may use, registers their remotes, loads each `./routes`, builds the route tree once and renders the `AppShell` layout with product switcher, the navigation of the manifests, user menu and tenant name in English and German; unavailable products (`incompatible`, `unreachable`, failing remotes) are shown as such, products the user may not use are never loaded. Each product gets its `usePlatform()` object; `PluginSlot` renders slot fills, empty without plugins.

  `service-platform` serves the host's build on tenant origins (`FUNDUS_MODULE_PLATFORM_DIR`, with a Content Security Policy of the tenant origin only), serves module assets at `/_modules/<slug>/<version>/<path>` for users who may use the product (ADR G-0016 §3.3), and `products` gains `localizedName`, `module`, `navigation` and `slotFills` for the products the caller may use (§6.3.5, §7.3). The image `fundus-platform` contains the host.

### Patch Changes

- Updated dependencies [45b4c15]
- Updated dependencies [3e7ef7d]
- Updated dependencies [cd1f329]
  - @funduslabs/secrets@0.3.1
  - @funduslabs/server@0.4.0

## 0.1.0

### Minor Changes

- d5e760f: The image `fundus-platform` (`apps/service-platform/Dockerfile`): non-root, with a health check on `/health/ready` and OCI version labels, published to `ghcr.io/funduslabs/fundus-platform` for every version of service-platform (ADR 0017). `deploy/compose/` runs it for local product development.

### Patch Changes

- Updated dependencies [3538908]
- Updated dependencies [db9e013]
- Updated dependencies [ac1d784]
  - @funduslabs/authz@0.1.1
  - @funduslabs/config@0.1.1
  - @funduslabs/core@0.1.1
  - @funduslabs/events-server@0.2.1
  - @funduslabs/secrets@0.3.0
  - @funduslabs/server@0.3.0
