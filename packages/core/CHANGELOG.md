# @fundusstack/core

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.21.0

### Minor Changes

- 54b0eff: The error codes `image_blank`, `image_dimensions_exceeded`, `image_format_unsupported` and `image_unreadable` (`422`) of an
  uploaded image.

## 0.20.0

### Minor Changes

- d94c2ce: Strangers can no longer use up the mails of an installation by asking for sign-in codes of addresses they know, nor lock a
  person out of a browser they signed in with before. The people in a demo cannot use the mails up either.

  - Within the pause after a mail with a code, a further sign-in of the address causes no mail and takes the code that is out,
    so its owner can sign in with it in any browser, once. The pauses grow from `platform.durations.signInCodeResend` (30 s) up
    to the new `platform.durations.signInCodePauseLimit` (10 minutes, with which nobody waits). `resendAvailableAt` says when the
    next mail can go out.
  - The new `platform.rateLimits.signInCodesPerDay` limits the codes in 24 hours to users in browsers that never signed in with
    their address, over the whole installation. It is off by default and meant for a mail service with a daily allowance. Beyond
    it the sign-in answers as usual and sends nothing, because a refusal would tell which addresses have an account; the code
    screen of `LoginScreen` tells everybody after a minute what to do when no email came.
  - The new `platform.rateLimits.invitationsPerDay` limits the invitations and welcome mails the people of one tenant send in 24
    hours (`429` with the new error code `mail_limit_reached`), `platform.rateLimits.demoMailsPerDay` all mails those in one demo
    cause, their sign-in codes included, and `platform.rateLimits.allDemosMailsPerDay` those of all demos together. All are off by
    default.
  - A browser that signed in with the address in the last 30 days has pauses and limits of its own. It gets the new cookie
    `fundus_known_browser`, which names nobody and ends with the sign-out, when the session is revoked and, in a demo, with the
    demo. The addresses are counted under a keyed hash.
  - When a sign-in is refused for longer than a minute, the page says from when it is possible again.
  - New metric `fundus_platform_sign_in_refusals_total{limit}`, and in the chart `service-platform` the alert
    `FundusSignInCodesUsedUp`.

  **Changed default:** `platform.durations.signInAddressWindow` is 1 hour instead of 10 minutes, and
  `platform.rateLimits.signInsPerAddress` (5) counts per address and client network, four times as many over all networks. So a
  sixth sign-in with one address from one network in a browser that is not known waits up to an hour. Somebody with four or more
  networks can still keep an address out of such browsers.

  **Check `gateway.http.trustedProxies`:** behind an Ingress or load balancer that is not listed there, all clients count as one
  network, and 5 requests of a stranger keep an address out of new browsers for an hour.

  Tests that sign the same address in repeatedly and wait for a new mail each time need `signInCodeResend: 1s` and
  `signInCodePauseLimit: 1s`, and a higher `signInsPerAddress`.

## 0.19.0

### Minor Changes

- 0c47665: `ERROR_CODES` has `feature_off_in_demo` (`403`) and `demo_mode_unknown` (`503`), with which a service refuses a feature that is
  off in demos.
- ea9efee: New error code `request_timeout` (`408`): a request did not arrive completely in time.

## 0.18.0

### Minor Changes

- 100783f: The error codes of the mail service (`FUN-417`): `mail_expired` and `mail_refused` (422), `mail_service_auth_failed`
  and `mail_service_rejected` (502), and `mail_service_unavailable` (503).

## 0.17.0

### Minor Changes

- 6fe8b99: The error code registry has the codes of folders backed by a secret source: `secret_folder_read_only` and `secret_source_has_folders` (409).

## 0.16.0

### Minor Changes

- c1f727c: The error code registry has the codes of secret bindings: `secret_not_bound` (403), `secret_binding_exists` and `secret_in_use` (409).

## 0.15.0

### Minor Changes

- 3793c26: The error code registry has the codes of the secret store: `secret_folder_grant_exists`, `secret_folder_not_empty` and `secret_limit_reached` (all 409).

## 0.14.0

### Minor Changes

- f7db930: The error code registry has the codes of secret sources: `invalid_secret_path` (400), `secret_source_auth_failed` (502), `secret_source_rejected` (502) and `secret_source_unavailable` (503).

  Breaking: the codes of the removed secret provider are gone: `secret_provider_missing`, `secret_provider_auth_failed`, `secret_provider_rejected` and `secret_provider_unavailable`.

## 0.13.0

### Minor Changes

- a728840: No tenant gets an address the installation reserves for its own hosts. The new setting `platform.reservedHosts` lists
  labels under `baseDomain` (`www` reserves `www.<baseDomain>`, any port) and full host names; its default is `www`,
  `mail`, `smtp`, `api`, `admin`, `operator`, `mailpit` and `smoke`, and a list of its own replaces it.
  `POST /tenants` answers such an address with `409` `host_reserved` and creates no tenant, and a `platform.setup.address`
  that is reserved stops the start. The operator address stays reserved without being listed (`409` `host_taken`).
  Installations that already use one of the default names for a new tenant set `reservedHosts` to a list of their own.
  `@fundusstack/core` registers the error code `host_reserved` (409).

## 0.12.0

### Minor Changes

- 9e3c5cb: Breaking for `@fundusstack/core`: the error code `secret_lease_invalid` is gone. Its only user, the deprecated `@fundusstack/secrets-vault`, is removed together with `@fundusstack/secrets-azure-key-vault`; both are no longer published. Resolve secret references through the secret provider contract (`createSecretProviderClient` of `@fundusstack/secrets`). The description of `@fundusstack/secrets` names that client instead of the removed `SecretProvider` interface.

## 0.11.0

### Minor Changes

- 1d11e96: Add the error codes `identity_provider_required` and `break_glass_user_required` (both `409`): a change that would leave a tenant that enforces single sign-on without an active identity provider or an active break-glass user.

## 0.10.4

### Patch Changes

- 149fd9d: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.

## 0.10.3

### Patch Changes

- 6a740dd: The logger and `describeError` read their values without type assertions (07 Code style § 7.7 (5)). Behaviour does not change.

## 0.10.2

### Patch Changes

- 5632db4: Types of validated data come from their schema (07 Code style § 7.7 (2)): the actors (`IIdentifiedActor`, `ISystemActor`, `IActorDelegate`), `IEventAudience` and the members of `IEventEnvelope` that the envelope schema checks are `z.infer` of their schemas. The types keep their shape.

## 0.10.1

### Patch Changes

- b3be855: A failed result's error (`{ code, detail, cause }`) is logged with its `code` and a description of its `cause`, never its `detail`. Before, `createLogger` logged it only as `{ name: "object" }`. An `outbox message failed` entry now names the message's `kind` and, for an event, its `eventType` and `eventTarget`, so the failing consumer can be told apart.

## 0.10.0

### Minor Changes

- af86488: Breaking: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>`: `Actor`, `ActorDelegate`, `EventAudience`, `EventEnvelope`, `IdentifiedActor`, `SystemActor`, `LogEntry`, `LogFields`, `LoggedError`, `Logger`, `LogLevel` gain the prefix; `LoggerOptions` is `ICreateLoggerArgs` and `FundusErrorOptions` is `IFundusErrorArgs`. The deprecated `FundusErrorCode` is gone: use `IErrorCode`. Interface properties are `readonly`.

## 0.9.1

### Patch Changes

- f2f7f17: Module-level values follow 07 Code style § 7.12: sets of names are `as const` arrays, computed numbers and strings are written as their value, and what was created at import is created on first use: the private address list of webhook checks, the schemas, scenario states and claimed ports of the test helpers (the port claims are released at exit as before, now registered on the first claim). `testing` reads the environment it hands to started services in a `config/` function. The public API is unchanged.

## 0.9.0

### Minor Changes

- ee3ace6: The error code `people_only_permission` (`422`): a permission only people may hold was given to a service account or team (FUN-272).

## 0.8.0

### Minor Changes

- 4b1a73e: The error code registry answers three codes with the status the MCP gateway documents for them, the only API that
  returns them: `reidentification_not_approved` with `409` (was `403`), `secret_provider_missing` with `422` (was
  `500`) and `oauth_url_forbidden` with `502` (was `400`). A gateway error that keeps its status no longer needs a
  status of its own besides its code.

## 0.7.0

### Minor Changes

- 0021684: The error code registry has `tenant_suspended` (`403`), with which `service-gateway` answers an API call at the address
  of a suspended tenant (`FUN-168`).

## 0.6.0

### Minor Changes

- 70a6a04: `EventEnvelope` has an optional `traceparent`: the W3C `traceparent` of the span that published the event (policy
  § 10.7 (3)), only between the services of the installation. `eventEnvelopeSchema` accepts it. Breaking for receivers: an
  internal subscriber that parses deliveries with `eventEnvelopeSchema` needs this version, since deliveries to internal
  subscribers now carry the member.

## 0.5.1

### Patch Changes

- 3524bd3: The default sink of `createLogger` writes each JSON line with `process.stdout.write` instead of
  `console.log` (policy § 7.14 (3)). The output does not change.

## 0.5.0

### Minor Changes

- cb1fdad: Add `attempt(work)` and `attemptSync(work)`: they run work that may throw or reject, such as a call of an external
  library or `JSON.parse`, and return its value or what it threw as an `IResult`, so a caller needs no `catch` of its
  own (07 Code style § 7.10 (3)).

## 0.4.0

### Minor Changes

- f970adb: Breaking: `loadConfig(schema, source?)` returns an `IResult` instead of throwing. Its error is an `IError` with the code
  `invalid_config` whose `detail` lists every problem; `details.problems` of the former `FundusError` is gone.
  `createUuidV7(now?)` no longer throws a `TypeError`: a time outside the 48 bits of a UUIDv7 is clamped to them and a
  fraction of a millisecond is cut off.

## 0.3.0

### Minor Changes

- a3ce32a: Register and manage customer services in `service-platform`. A user with `platform.manage_services` registers a service
  with a slug that starts with `x-` and is unique in the organisation, its `https` URL and the PEM of the certificate
  authority of its server certificate: `GET`/`POST /organization/customer-services` and
  `GET`/`PATCH`/`DELETE /organization/customer-services/{id}` (table `registry_customer_service` with row-level security;
  registration, change and removal are `platform.customer_service.created`, `.updated` and `.deleted`). A slug taken in the
  organisation is `409` `customer_service_slug_taken`, which `core` adds to its error codes. `service-gateway` looks up the
  services of a tenant with `X-Fundus-Lookup: customer-services`. The platform SDK gets `customerServices` and the hooks
  `useCustomerServices` and `useCustomerService`.
- f1aff68: **Breaking:** log entries follow policy 10 Observability: fixed messages, the required fields and no error text.

  - `createLogger` requires `service: { name, version }`, writes them as `service.name` and `service.version` (the
    field `service` is gone) and writes every level to stdout. A caught error goes into the field `error`; of it only
    `name`, `code`, the stack trace without the message and the same of its causes are written.
  - `@fundusstack/server`: request log entries carry `spanId` and, once the caller is known, `sub`, `tenantId` and `act`
    (`RequestFields.identifyCaller`; `createProductAuthenticationMiddleware` calls it). A server error is logged once, as
    `request failed`; a refused JWT is not logged. `handOverErrors` marks every error handled, so h3 no longer prints
    unexpected errors with their message. `PlatformJwtVerification` of status `unavailable` carries the caught error in
    `cause` instead of `reason`.
  - `@fundusstack/events-server`: `startPollingWorker` takes `name` instead of `failureMessage` and logs
    `background round failed` with the field `worker`. The failure of an outbox message's last attempt is an `error`
    (`OutboxHandling.maxAttempts`).
  - Operators: `msg` values changed (`start step done` and `start step failed; retrying` with the field `step`), error
    texts (`reason`, `cause`) are now the field `error`, refused client assertions, refused JWTs and accepted invitations
    are not logged, and a dead internal webhook delivery is an `error`.

- e1d70d0: Register modules per tenant in `service-platform` and return them in one ordered list. A user with
  `platform.manage_modules` registers a customer module with a name, a description, an `https` URL and a slug that starts
  with `x-` and is unique in the organisation: `GET`/`POST /organization/customer-modules` and
  `GET`/`PATCH`/`DELETE /organization/customer-modules/{id}` (table `registry_customer_module` with row-level security;
  registration, change and removal are `platform.customer_module.created`, `.updated` and `.deleted`). A slug taken in the
  organisation is `409` `customer_module_slug_taken`, which `core` adds to its error codes together with
  `local_module_slug_taken`. `GET /organization/modules` returns all modules of the organisation in one list: first the
  modules of the installation that are enabled for it, in the order of the configuration, then the active customer modules
  in the order of registration. The address of a product's module is now `platform.products[].module.url` in the
  configuration of the installation, not the service manifest. A user with `platform.develop_modules` keeps local modules
  (a slug and a `localhost` or `127.0.0.1` address with a port) that only they see: `GET`/`POST /auth/local-modules` and
  `PATCH`/`DELETE /auth/local-modules/{id}`. `service-gateway` looks up the module addresses and the active local modules
  of the calling user with `X-Fundus-Lookup: modules`. The platform SDK gets `customerModules`, `localModules` and
  `modules` and the hooks `useCustomerModules`, `useCustomerModule`, `useLocalModules` and `useModules`.
- bef1074: **Breaking:** the packages move from `@funduslabs` on GitHub Packages to
  `@fundusstack` on npm (`https://registry.npmjs.org/`). The code is the same;
  only the scope and the registry change. Releases of the old names stop, and
  the old names are deprecated.

  Migrate a consumer once:

  1. Replace the scope in every `package.json`, import, filter and script, for
     example with
     `git grep -lz '@funduslabs' | xargs -0 perl -pi -e 's/\@funduslabs\b/\@fundusstack/g'`.
  2. Point the scope at npm instead of GitHub Packages. The packages are
     restricted, so reading them needs a token of the npm organisation
     `fundusstack`. In `.npmrc`:

     ```ini
     @fundusstack:registry=https://registry.npmjs.org/
     //registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
     ```

     In CI, set `NODE_AUTH_TOKEN` to a read-only npm token for `@fundusstack`
     (`actions/setup-node` with `registry-url: https://registry.npmjs.org`).
     Locally, run `npm login` as a member of the organisation.

  3. Run `pnpm install` to rewrite the lockfile.

- 1ae137e: **Breaking:** service accounts sign in with OAuth client credentials, and personal access tokens (`fpat_`) and API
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

### Patch Changes

- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.

## 0.2.0

### Minor Changes

- 1681358: Breaking: `Result`, `Ok` and `Err` are replaced by `IResult<TValue, TError>`, and
  the flag `ok` of a result is now `isOk`. The error codes of `FundusError` are
  those of the new registry `ERROR_CODES`; another code no longer compiles.

  `core` also exports the error value `IError`, `isErrorCode` and `memoize`.
  `FundusError` is deprecated.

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

## 0.1.1

### Patch Changes

- 3538908: The README lists every export of the package, its types included.

## 0.1.0

### Minor Changes

- e1678dc: `Actor.type` gains `product` and `operator`, and `FundusEvent` gains the optional `audience` (`EventAudience`), so events products deliver to the platform keep their actor and realtime audience.
- d9f1fe2: `Actor` gains the optional `pseudonymous` marker: `true` when the actor's id is a pseudonym (`psn_…`), not a user id (ADR 0015).
- 4b209a6: `Actor.type` gains `service_account`, so events can name the service account that caused them.
