# @fundusstack/platform-sdk

## 0.92.1

### Patch Changes

- 7f46fc4: The checks and lists of the authorisation API (`/authz/evaluations`, `/authz/subject-evaluations`, `/authz/resources`, `/authz/subject-resources`) answer about the resources of the organisation of the request and about the products of the installation. Every other resource is answered like one that does not exist.

## 0.92.0

### Minor Changes

- 62aaa0e: A service of the installation can register the address of a server outside the installation without a certificate authority, for a server with a certificate of a public one, and it can block an address (`isBlocked` of `address-certificate-authorities`). The proxy then refuses every call of the organisation to it with the new error `outbound_address_blocked`. The addresses of a product that the organisation disabled count as blocked until it is enabled again.

## 0.91.0

### Minor Changes

- af4ad71: Add `PLATFORM_EVENT_TYPES`, the types of every event the platform sends to webhooks.

## 0.90.0

### Minor Changes

- 90fbf23: `GET /api/platform/v1/organization/demo-mode` and `demoMode.get()` say when a demo was handed over (`handedOverAt`) and how many real
  people ever got an account in it (`peopleCount`). The time never changes and the number never falls. Both are absent when they are not
  known, as for every demo that was handed over before this version.

## 0.89.0

### Minor Changes

- a0fc578: Teams come with their `parentId`, and in lists with `counts` of members, subteams, roles and permissions; roles with their `permissionIds`, and in lists with `assigneeCounts`; members of a team with their `access`. Teams can be searched with `nameOrMember`, by their name or by a direct member.

## 0.88.1

No changes in this release.

## 0.88.0

### Minor Changes

- fbfe1a7: `platform.support.contactUrl` names where people ask for help: a `mailto:` address or a web page such as a Teams chat. `GET /organization` returns it as `supportUrl`.

## 0.87.0

### Minor Changes

- f19edfd: `service-gateway`, the single entry point of an installation, is now called `service-proxy`. The slug `gateway` is free for a
  product, and the platform reserves `proxy` instead. Update every service, chart and configuration of an installation together: an old
  and a new part do not work with each other.

  | Before                                                   | Now                                               |
  | -------------------------------------------------------- | ------------------------------------------------- |
  | Image, chart and Helm values `service-gateway`           | `service-proxy`                                   |
  | Section `gateway:` of `fundus.config.yaml`               | `proxy:`; a file with only the old one is refused |
  | Common name and `client_id` `service-gateway`            | `service-proxy`                                   |
  | Audience `gateway` of the way out (`WAY_OUT_AUDIENCE`)   | `proxy`                                           |
  | Service `<release>-service-gateway-way-out`              | `<release>-service-proxy-way-out`                 |
  | `/api/platform/v1/gateway-routes`                        | `/api/platform/v1/proxy-routes`                   |
  | Events `platform.gateway_route.*`                        | `platform.proxy_route.*`                          |
  | `gatewayRoutes`, `IGatewayRoute` and the types around it | `proxyRoutes`, `IProxyRoute`                      |

  A migration renames the table of the routes and keeps its rows; webhook subscriptions to the old event types follow. `loadFundusConfig` takes
  `formerSection`, the name a section had before.

## 0.86.0

### Minor Changes

- 39fb2c2: `createCollectionDocument` takes `total` and writes it into `meta.page.total`. The lists of users, teams and service accounts of the platform count the resources of all pages with `page[total]=true`.
- 39fb2c2: `GET /organization` names the domain an organization shares with others (`baseDomain`), when its address is directly below `platform.baseDomain` or `platform.demos.baseDomain`.
- 39fb2c2: A product's manifest can name its page on the public website (`websiteUrl`, `https` only). The platform lists it with the products, and the console links it as "Learn More". An older platform refuses a manifest with this member.

## 0.85.0

No changes in this release.

## 0.84.0

### Minor Changes

- `@fundusstack/platform-sdk` replaces the packages `core`, `api-client`, `manifest` and `tsconfig`, which are no longer
  published. Nothing they export changed, only where it is imported from:

  | Before                                     | Now                                               |
  | ------------------------------------------ | ------------------------------------------------- |
  | `@fundusstack/core`                        | `@fundusstack/platform-sdk/core`                  |
  | `@fundusstack/api-client`                  | `@fundusstack/platform-sdk/api`                   |
  | `@fundusstack/manifest`                    | `@fundusstack/platform-sdk/manifest`              |
  | `@fundusstack/secrets/reference`           | `@fundusstack/platform-sdk/secrets`               |
  | `@fundusstack/tsconfig/base.json`          | `@fundusstack/platform-sdk/tsconfig/base.json`    |
  | `@fundusstack/tsconfig/library.json`       | `@fundusstack/platform-sdk/tsconfig/library.json` |
  | `@fundusstack/tsconfig/react-library.json` | `@fundusstack/platform-sdk/tsconfig/react.json`   |
  | `@fundusstack/tsconfig/app.json`           | `@fundusstack/platform-sdk/tsconfig/react.json`   |

  `parseSecretUri`, `formatSecretUri`, `isSecretName`, `isSecretPath` and `ISecretUri` are no longer exported by the package
  for secrets itself. `scripts/renamePackages.ts` of the stack repository changes the imports of a repository.

- Everything in the repository now has one version: every package, image and chart.

## 0.41.0

### Minor Changes

- 046f27b: The generated types contain the operations `getOrganizationLogo` and `updateOrganizationLogo`.

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0
  - @fundusstack/api-client@0.5.11

## 0.40.0

### Minor Changes

- 42b6eef: `POST /api/platform/v1/organization/demo-contact-requests` reports that somebody opened "Talk to us" in place of a feature that is off
  in a demo. It becomes the event `platform.demo.contact_requested` with the feature and without the user. It is off unless the installation sets `platform.demos.shouldReportContact`; `isContactReported` of the
  demo mode says so.
- 0e2bc8e: The owner of a demo is asked once whether they want a guided tour. `GET` and `PATCH /api/platform/v1/auth/me/tour-choice` read and
  store the answer for the signed-in user, and `platform.tour_choice.updated` reports it without naming anybody.

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0
  - @fundusstack/api-client@0.5.10

## 0.39.0

### Minor Changes

- aa1c0c4: `demoPlatformUrl` of `createPlatformClient`, `createSecretClient`, `createSecretBinder` and `handleDeletionEvent` names the
  domain the demos of the installation are below. A credential of a direct subdomain of it is then accepted as one of a tenant;
  look-alike hosts, deeper levels and the domain itself are refused. Without it nothing changes.
- 1327755: `createRequireFeature(features)` refuses the features a service declares as off in demos: `403` `feature_off_in_demo` in a
  demo, `503` `demo_mode_unknown` when the platform does not say whether it is one. The client has `demoMode.get()`.
- f708eaf: The generated types know the operations `/demo-tenants` of the service that manages demos, and the `resource`
  `urn:fundus:installation` of the client credentials grant.
- f712034: The generated types have `privacyNoticeUrls` of `GET /auth/sign-in-methods`.

### Patch Changes

- a8159cc: The description of `updateDemoTenant` in the generated types says what `503` `relationships_not_applied` means and that a hand-over can be repeated.
- 236a164: The documentation in the generated types says which operations are `403` `feature_off_in_demo` in a demo.
- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0
  - @fundusstack/api-client@0.5.9

## 0.38.0

### Minor Changes

- cfc711e: The generated types know demos, tenants with an end date: `isDemo` and `expiresAt` of the resources `tenants` and
  `organizations`, and `filter[isDemo]` of `GET /tenants`.

## 0.37.1

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/api-client@0.5.8

## 0.37.0

### Minor Changes

- 762db2a: `addressCertificateAuthorities` on the platform client: a service registers, lists, reads, replaces and removes the certificate authority the gateway trusts for an `https` origin of an organization.

## 0.36.1

### Patch Changes

- 76bdff4: `sourcePath` of a new secret folder is optional in the generated types: it is only allowed together with a source.

## 0.36.0

### Minor Changes

- 1812d96: Breaking: the clients of service account credentials and webhook subscriptions read the credential from `meta.credential`, so this version needs a platform that answers with it. What they return is unchanged.
- 17f5394: Services use the secrets bound to them. `createSecretClient` resolves `secret://` references and declared names in batches and caches them in process memory: 60 seconds, and up to 15 minutes while the platform or a source is out of service; `handleEvent` drops what an event makes invalid. `createSecretBinder` binds the secrets an object references for the user who saves it, and ends the bindings it no longer needs. The platform client has the resource `secretBindings`.

### Patch Changes

- b1c4d01: The generated types describe the import of a `.env` file.
- e973340: The generated types describe `secret-sources` and `secret-entries`.
- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0
  - @fundusstack/api-client@0.5.7

## 0.35.3

### Patch Changes

- 112a5b6: The generated types describe `secret-bindings`, `secret-resolutions` and the `declaredSecrets` of products and customer services.
- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0
  - @fundusstack/api-client@0.5.6

## 0.35.2

### Patch Changes

- a136c6d: The generated types describe the secret store: `secret-folders`, `secret-folder-grants` and `secrets`.
- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0
  - @fundusstack/api-client@0.5.5

## 0.35.1

### Patch Changes

- 5b31372: The generated types describe the token endpoint without the audience `secret-provider`.
- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0
  - @fundusstack/api-client@0.5.4

## 0.35.0

### Minor Changes

- c8368dc: `operatorIdOf(email)` is exported: the id the platform gives an operator, which is the `actor.id` of the events an operator causes, so a service that knows the operators' addresses can tell who acted.

## 0.34.1

### Patch Changes

- a728840: No tenant gets an address the installation reserves for its own hosts. The new setting `platform.reservedHosts` lists
  labels under `baseDomain` (`www` reserves `www.<baseDomain>`, any port) and full host names; its default is `www`,
  `mail`, `smtp`, `api`, `admin`, `operator`, `mailpit` and `smoke`, and a list of its own replaces it.
  `POST /tenants` answers such an address with `409` `host_reserved` and creates no tenant, and a `platform.setup.address`
  that is reserved stops the start. The operator address stays reserved without being listed (`409` `host_taken`).
  Installations that already use one of the default names for a new tenant set `reservedHosts` to a list of their own.
  `@fundusstack/core` registers the error code `host_reserved` (409).
- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0
  - @fundusstack/api-client@0.5.3

## 0.34.0

### Minor Changes

- cdc3089: Operators list the data of every disabled product of every tenant that waits to be deleted in one call, the longest
  disabled first: `GET /tenant-product-deletions` (`listTenantProductDeletions`). Each item has the tenant, the product,
  `dataStatus`, `disabledAt`, `finalDeletionAllowedAt` and, once the final deletion started, `unconfirmedServices`. With
  `platform.operatorAddress`, every item of the operators' weekly deletion reminder links to its page of the operators'
  console (`/tenants/<tenantId>`, `/tenants/<tenantId>/products/<slug>`), and the mail ends with the link to
  `/deletions`, all with the scheme of `publicScheme`. The reminder period is the new `durations.deletionReminder`
  (`7d` by default, as before).

## 0.33.2

### Patch Changes

- 7febcf6: The secret provider gets JWTs of its own audience, `secret-provider` (`SECRET_PROVIDER_AUDIENCE` of `@fundusstack/secrets`).

  - `@fundusstack/service-platform`: the client credentials grant issues a service's JWT for `audience=secret-provider`; token exchange, `jwt-bearer` and the tokens of a tenant's service accounts never do (`invalid_target`). No product may be named `secret-provider`.
  - `@fundusstack/secrets`: `createSecretProviderClient` calls `token` with `{ tenantId, audience: "secret-provider" }` (`ISecretProviderTokenRequest`); the contract names the audience and a `401` for any other. Pass the audience on, e.g. `token: ({ tenantId, audience }) => serviceCredentials.forTenant(tenantId, { audience }).credential()`.
  - Breaking for `@fundusstack/testing`: `startFakeSecretProvider` answers `401` to a token whose `aud` is not `secret-provider`. The fake platform issues such JWTs for client credentials.
  - `@fundusstack/platform-sdk`: the generated types describe the new audience.

## 0.33.1

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0
  - @fundusstack/api-client@0.5.2

## 0.33.0

### Minor Changes

- bda5b07: Add `identityProviders.test(id)` (`POST /identity-providers/{id}/test`), the `IIdentityProviderTest` type and the `useTestIdentityProvider` hook. The result lists each check of the provider (discovery, issuer, endpoints, signing keys), whether it passed and why not.

### Patch Changes

- 7605188: Deleting a user no longer suspends the service accounts it owns: they pass to the longest-standing active owner of the organization and keep working (`platform.service_account.updated` with `changed: ["owner"]`). Deactivating a user still follows `settings.serviceAccounts.onOwnerDeactivated`.

## 0.32.0

### Minor Changes

- 6c19189: `GET /auth/local-modules/{id}` returns one local module of the signed-in user with the `ETag` that a change or a
  deletion needs, and `localModules.get(id)` of the platform SDK reads it. Before, only a write returned the `ETag`, so a
  local module could not be switched off or removed after the page was loaded again.

## 0.31.0

### Minor Changes

- 1f69ae0: `identityProviders` reads, creates, changes and deletes the organization's OIDC identity providers
  (`/identity-providers`), with `useIdentityProviders` and `useIdentityProvider` for React. The client secret is
  write-only: `create` and `update` send it, and no answer contains it, only `clientSecretUpdatedAt`.

## 0.30.1

### Patch Changes

- 2c772c0: Regenerate the types of the platform API: the description of `GET /auth/sso/callback` (`getSsoCallback`) says that the PKCE verifier and the `nonce` are derived from the browser's interaction cookie and that the platform's ID tokens pass on the provider's `amr`.

## 0.30.0

### Minor Changes

- 13a96b0: Regenerate the types of the platform API: single sign-on with `POST /auth/sign-ins` (`method`, `identityProviderId`, `returnTo`, `meta.redirectUri`), `GET /auth/sso/callback` and `GET /auth/sign-in-methods`.

## 0.29.0

### Minor Changes

- 1d11e96: Regenerate the types of the platform API: the `identity-providers` operations and the organization settings `security.isSsoEnforced` and `security.isJustInTimeProvisioningEnabled`.

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0
  - @fundusstack/api-client@0.5.1

## 0.28.2

### Patch Changes

- 2586641: `customerServices.list`, `.page`, `.get`, `.create` and `.update` return the read-only `manifestState`,
  `manifestReason` and `manifestFetchedAt` of a customer service. The resource schema dropped them before.

## 0.28.1

### Patch Changes

- 203e89c: The generated types name the `429` that `service-gateway` can answer on health, version, the OpenAPI document, the
  OAuth and OpenID Connect metadata, `authorize`, the JWKS and UserInfo.

## 0.28.0

### Minor Changes

- fb604b2: `service-platform` reads the manifests of the customer services of every tenant. A background worker fetches
  `<url>/.well-known/fundus-manifest` through the gateway's way out, with the tenant's client certificate and the
  registered authority, right after a registration or a change of URL or authority and then every
  `durations.manifestRefresh`. Readings run concurrently, so a slow or failing service delays neither the others nor
  the start. A manifest must name the registered slug, accept the platform's version and declare no SpiceDB schema.
  The last valid one is stored per tenant and service, and its permissions appear in that tenant's role management only.
  A permission a newer manifest drops leaves the tenant's roles and assignments. `customer-services` resources gain the
  read-only attributes `manifestState` (`pending`, `valid`, `invalid`, `unreachable`), `manifestReason` and
  `manifestFetchedAt`, also in the `platform-sdk` types. A service that has never had a valid manifest stays off: the
  gateway answers `404` for it. When a newer manifest is invalid or cannot be fetched, the last valid one stays in use.
  The `ETag` of a customer service leaves these attributes out, so a reading between a `GET` and a `PATCH` does not
  cause `412`.

## 0.27.5

### Patch Changes

- cb9bf66: Every resource the SDK reads is parsed with a zod schema of its attributes as the OpenAPI document of the platform
  describes them, instead of being taken as it comes: an attribute of the wrong type is a malformed answer
  (`internal`, `502`), and an attribute the document does not name is dropped. The public API is unchanged.
- Updated dependencies [def734b]
  - @fundusstack/api-client@0.5.0

## 0.27.4

### Patch Changes

- 96dca03: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.

## 0.27.3

### Patch Changes

- 33b0f25: Split the long and complex functions of the resources, the service credentials and the transport, and replace the type assertions with type guards and `Reflect.get`. No change to behaviour or the public API.

## 0.27.2

### Patch Changes

- eea2b9a: `GET /authz/relationships` lists relationships with a wildcard subject (`role:…#<permission>@user:*`) and with an id
  that contains `/` (`customer_permission:<tenant>/x-invoices/approve`) instead of answering `500 invalid_response`. The
  listing's attributes use the new response-only components `StoredObjectRef` and `StoredSubjectRef`; the request
  schemas stay as strict as before.

  `@fundusstack/platform-sdk`'s generated types name the two components; both are `string`, as before.

## 0.27.1

### Patch Changes

- 542765c: Local boolean variables and callback parameters start with `is`, `has`, `can` or `should` (07 Code style § 7.6 (3)). Internal names only; the API does not change.
- Updated dependencies [6a740dd]
  - @fundusstack/core@0.10.3

## 0.27.0

### Minor Changes

- fa7826c: Breaking: booleans of the platform API and configuration start with `is`, `has`, `can` or `should` (07 Code style § 7.6 (3)).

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

## 0.26.0

### Minor Changes

- 74be9f0: Breaking for `@fundusstack/platform-sdk`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IPlatformClient`, `IRelationship`, `IModule`, …); the arguments of a function are `I<Function>Args`, those of the resources' `create` and `update` named after the operation (`CreateCustomerServiceInput` → `ICreateCustomerServiceArgs`, `UpdateNotificationInput` → `IUpdateNotificationArgs`, …); arguments several functions share have names of their own (`PageSizeInput` → `IPageSize`, `ReceiverOptions` → `IReceiver`). The types of the OpenAPI document are conditional types over `components`, and aliases of other interfaces are interfaces extending them. Constants are in UPPER_SNAKE_CASE. The React entry and the generated types are unchanged. The boolean attributes of the API (`enabled`, `read`, `includeSubteams`) follow with the API. The other packages and the host follow the renames.

## 0.25.3

### Patch Changes

- 981731b: Breaking for `@fundusstack/api-client`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface is named `I<Name>` (`IApiError`, `IJsonApiClient`, `IListOperations`, `IResourcePage`, …); `JsonApiClientInput` is `ICreateJsonApiClientArgs`; what every request or list takes has a name of its own: `RequestOptions` → `IRequestSettings`, `ListInput` → `IListSelection`, `SortedListInput` → `ISortedListSelection`; `FetchFunction` is an interface with a call signature. The other packages and the host follow the renames.
- Updated dependencies [981731b]
  - @fundusstack/api-client@0.4.0

## 0.25.2

### Patch Changes

- 93b8be9: The description of creating a webhook subscription says that deliveries leave through the way out of the gateway (FUN-191).

## 0.25.1

### Patch Changes

- af86488: Use the renamed types of `@fundusstack/core` (`IEventEnvelope`, `IActor`, `ILogger` and the others of 07 Code style § 7.6). No change in behaviour.
- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0
  - @fundusstack/api-client@0.3.8

## 0.25.0

### Minor Changes

- 1dac9d5: The last operations follow policy 08 § 8.5 (1) and § 8.6 (1) and (4) (FUN-250). Breaking:

  - `/webhook/subscriptions` → `/webhook-subscriptions`, `/webhook/deliveries` → `/webhook-deliveries`; `rotateWebhookSecret` → `rotateSecretWebhookSubscription`, `redeliverWebhook` → `redeliverWebhookDelivery`.
  - `publishEvent` → `createEvent` (`POST /events`), `evaluate` → `createEvaluation` (`POST /authz/evaluations`).
  - `resendTenantOwnerInvitation` → `resendOwnerInvitationTenant`, `resetTenantOwnerAccess` → `resetOwnerAccessTenant`.
  - `GET /deletion-confirmations/{eventType}` → `/deletion-confirmations/{id}`; the id is the event type.
  - `POST /auth/invitations/accept` → `POST /auth/invitation-acceptances` (`createInvitationAcceptance`, was `acceptInvitation`).
  - The OpenAPI export lists no operation as not renamed any more.
  - `platform-sdk`: the webhook and deletion-confirmation resources call the new paths; the generated types follow.

## 0.24.0

### Minor Changes

- b078b43: The operations below `/api/platform/v1/organization/` follow policy 08 § 8.5 (1) and § 8.6 (1) and (4) (FUN-250). Breaking:

  - `/organization/users/{id}/sessions[/{sessionId}]` → `/organization/users/{userId}/sessions[/{id}]`; `revokeUserSessions` → `deleteUserSessions`, `revokeUserSession` → `deleteUserSession`.
  - `/organization/users/{id}/applications[/{applicationId}]` → `/organization/users/{userId}/authorized-applications[/{id}]`; `revokeUserApplication` → `deleteUserApplication`.
  - `/organization/users/{id}/mfa` → `/organization/users/{userId}/mfa-factors`; `/organization/users/{id}/mfa/{mfaId}/reset` → `/organization/users/{userId}/mfa-factors/{id}/reset`.
  - `/organization/service-accounts/{id}/credentials[/{credentialId}]` → `/organization/service-accounts/{serviceAccountId}/service-account-credentials[/{id}]`; `revokeServiceAccountCredential` → `deleteServiceAccountCredential`.
  - The `DELETE`s of relationships are `delete…`: `deleteUserRoles`, `deleteUserPermissions`, `deleteTeamMembers`, `deleteTeamPermissions`, `deleteTeamRoles`, `deleteServiceAccountRoles`, `deleteServiceAccountPermissions` (were `remove…`).
  - `platform-sdk`: the service account credentials resource calls the new paths; the generated types follow.

## 0.23.1

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/api-client@0.3.7
  - @fundusstack/core@0.9.1

## 0.23.0

### Minor Changes

- 9778138: The operations below `/api/platform/v1/auth/` follow policy 08 § 8.5 (1) (FUN-250). Breaking:

  - `POST /auth/authorizations/{id}/decision` moved to `/auth/authorizations/{id}/decide` (`decideAuthorization`).
  - `GET /auth/mfa-factors/{id}/codes` moved to `/auth/mfa-factors/{id}/recovery-codes` (`getUserMfaRecoveryCodes`). `POST …/codes` moved to `/auth/mfa-factors/{id}/regenerate-recovery-codes` and is `regenerateRecoveryCodesMfaFactor` (was `regenerateUserMfaRecoveryCodes`).
  - Renamed operation IDs: `enrollSignInMfa` → `enrollMfaSignIn`, `resendSignInCode` → `resendCodeSignIn`, `verifySignInEmailCode` → `verifyEmailCodeSignIn`, `verifySignInMfa` → `verifyMfaSignIn`, `revokeDelegation` → `deleteDelegation`.
  - `platform-sdk`: the generated types follow.

## 0.22.0

### Minor Changes

- 2147adf: Health and version follow policy 08 § 8.2 (3) and § 8.3 (1) (FUN-250). Breaking:

  - `@fundusstack/server`: `handleLiveness`, `handleReadiness` and `handleVersion` answer JSON:API (`application/vnd.api+json`) with the `ETag` of their resource: `health-checks` `live` and `ready` (`status`, `checks`) and `versions` named by the build (`name`, `version`, `apiVersions`). A failing readiness check is `503` with one error `unavailable` per failing check and every check in `meta.checks`. Serve them at `/api/<slug>/v<N>/health/live`, `…/health/ready` and `…/version`.
  - `@fundusstack/service-platform`: `GET /health/live`, `GET /health/ready` and `GET /version` moved to `/api/platform/v1/health/live`, `/api/platform/v1/health/ready` and `/api/platform/v1/version`; the image's health check and the chart's probes follow.
  - `@fundusstack/service-gateway`: checks the readiness of `service-platform` at its new path; its own `/health/*` and `/version` answer JSON:API.
  - `@fundusstack/testing`: the contract feature `system` calls `getLiveness`, `getReadiness` and `getVersion` by `operationId` (step `the contract tests call {string}`, replacing `the contract tests send {word} {string}`) and expects JSON:API; `startServiceProcess` takes `livenessPath` (`/health/live` when absent).
  - `@fundusstack/platform-sdk`: the generated types name the new paths.

## 0.21.1

### Patch Changes

- f970837: The source files lie in the folders of 07 Code style § 7.2 (`constants/`, `errors/`, `services/`; the generated OpenAPI types in `generated/`). The public API is unchanged.

## 0.21.0

### Minor Changes

- ee3ace6: A permission of the catalogue has the attribute `isPeopleOnly` (FUN-272).

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0
  - @fundusstack/api-client@0.3.5

## 0.20.0

### Minor Changes

- ee778f2: `gatewayRoutes` lists, reads, registers, changes, switches and deletes the gateway routes of the calling service (`/gateway-routes`, FUN-213).

## 0.19.1

### Patch Changes

- e5073de: The types of `deleteCustomerService` describe that deleting a customer service takes its permissions from every role and assignment of the organization.

## 0.19.0

### Minor Changes

- 0b86129: `createServiceCredentials(…).forUser(tenantId, userId, { audience })` gets a JWT for a user outside a request with the
  `jwt-bearer` grant (RFC 7523, policy § 9.7 (2), `FUN-190`): an assertion for the user, signed anew for every request
  with the key of `private_key_jwt`; the receiver sees the user in `sub` and the service in `act`. It needs the user's
  delegation (`POST /auth/delegations`) and a private key; with a client secret it fails as `bad_request` before anything
  is sent. One cached JWT per user and receiver, renewed like the others.

  **Breaking:** `forwardedJwt` and `createProductCredentials` (with `ProductCredentials` and `ProductCredentialsInput`)
  are removed, as the platform no longer accepts a JWT issued for a product. Use `createServiceCredentials(…).exchange`
  for the caller of a request and `createServiceCredentials(…).forTenant` with `{ clientSecret }` for the service itself.
  An OAuth error of the token endpoint now reads "refused the service credential".

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0
  - @fundusstack/api-client@0.3.4

## 0.18.2

### Patch Changes

- 9d4eae2: The authorisation API refuses the relations internal to the SpiceDB schema for every caller (`400` `invalid_request`,
  `FUN-283`): `tenant` `assigned_<permission>` and every permission of `role` (`<permission>`, `grants_<permission>`).
  They held whether or not their product was enabled for the tenant, so asking for them could answer `true` for a product
  that is not enabled. `POST /authz/evaluations`, `POST /authz/subject-evaluations`, `GET /authz/resources` and
  `GET /authz/subject-resources` refuse them; ask for the permission on `tenant` instead.
  `platform-sdk`: the generated API types carry the new descriptions.

## 0.18.1

### Patch Changes

- 0257013: A `DELETE` that ends access accepts `If-Match` without requiring it (policy 08 § 8.10 (4), § 8.5 (7), `FUN-252` part
  B): sign-out, revoking a session, delegation, service account credential or authorized application, and removing an
  authenticator app. When sent, `If-Match` is compared with the `ETag` of the resource and a mismatch is `412`; the
  operations declare `x-fundus-ends-access: true`. New single-resource reads with `ETag`: `getDelegation`,
  `getUserMfaFactor`, `getServiceAccountCredential` and `getUserSession`. The OpenAPI export fails on a single-resource
  `PATCH` or `DELETE` without a required `If-Match` and `412` that does not declare `x-fundus-ends-access`.

  - `platform-sdk`: the generated types follow the API.

## 0.18.0

### Minor Changes

- 424fd3a: The platform API follows more of policy 08 (`FUN-252` part A). Breaking for clients of the API:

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

## 0.17.1

### Patch Changes

- 0d0d84a: The generated types describe on which addresses the platform's OpenAPI document is served (`FUN-168`).
- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0
  - @fundusstack/api-client@0.3.3

## 0.17.0

### Minor Changes

- 18b93d5: The OpenAPI types include the delegations (`createDelegation`, `listDelegations`, `revokeDelegation`) and the
  `JwtBearerRequest` of the token endpoint (`FUN-218`).

## 0.16.1

### Patch Changes

- 496a215: Exactly the operations of the authorisation server declare `x-fundus-credential: forwarded` (policy § 9.5 (2),
  `FUN-189`): the OAuth and OpenID Connect endpoints, and the operations that issue, read, step up or end a session, an
  MFA factor or a consent, also those of a user (`users/{id}/sessions`, `users/{id}/mfa`, `users/{id}/applications`).
  `openapi:export` refuses the document when an operation declares it wrongly. The gateway forwards them unchanged,
  sends a public operation no session cookie and no `Authorization`, and gives the event stream a JWT instead of the
  cookie or token. It closes such a stream once its session or token is revoked, checked every
  `durations.revocationCheck` (new, `5s`); the platform keeps a stream opened with the gateway's JWT open.
- f3a18b0: The types of the token endpoint describe the token exchange of `service-gateway`: the `subject_token_type`
  `urn:fundus:params:oauth:token-type:session_id` and its client authentication by certificate (`FUN-189`).
- Updated dependencies [d5a5b08]
  - @fundusstack/api-client@0.3.2

## 0.16.0

### Minor Changes

- 7956f6b: `client.certificateAuthority.get()` and `useCertificateAuthority()` read the certificate of the organisation's
  authority (`GET /organization/certificate-authority`), and a customer service has a `name` that `customerServices.create`
  and `.update` set.

## 0.15.0

### Minor Changes

- 5722020: `createPlatformClient({ traceparent })` sends the caller's `traceparent` with every request of a server transport
  (policy § 10.7 (2)), and `events.publish` sends the event's `traceparent` as the attribute of the same name.

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0
  - @fundusstack/api-client@0.3.1

## 0.14.0

### Minor Changes

- 87d794a: The OpenAPI types include `updateMe` (`PATCH /auth/me`), its `MeUpdateDocument` and the new `theme` attribute of
  `users`.

## 0.13.0

### Minor Changes

- 7e4b279: `Notification` has the optional `link`: the path in the console of the page the notification is about.

## 0.12.0

### Minor Changes

- 65a2417: **Breaking:** a failed permission check on a single user, team, service account or session of the caller's tenant is
  `403` `permission_missing`, no longer `404` or an empty list. Only what does not exist, or belongs to another tenant,
  is `404`.

  - The sessions, applications and authenticator apps of a user and the credentials of a service account answer `403` to
    whoever may not see them, and `404` for an unknown, foreign or deleted user or account. All four were an empty list.
  - Changing or deleting a user, team or service account without the permission is `403`, whatever the id names.
  - `getUser` declares `x-fundus-permission` `user#view` and `getServiceAccount` `service_account#view`: a user or
    service account still reads itself without `platform.view_directory`.
  - The host shows nothing for a section the viewer lacks the permission for, and has its own text for
    `permission_missing`.

- 5ad4899: `handleDeletionEvent` handles the events after which a service deletes data for good
  (`platform.tenant.purge_due`, `platform.product.purge_due`): it deletes, confirms to the platform, and deletes no data
  of a product whose deletion no longer runs. `client.deletionConfirmations` reads and gives the confirmations.
- 865eb11: Services call the platform at its internal address instead of a tenant's public address (note "Tenancy", section
  Addressing). `platform.internalAddress` (`host:port`, only with `platform.http.tls`) names that address; there the
  platform takes the tenant from the verified JWT, never from `Host`: the JWT's `tenantId` must name an active tenant and
  its `iss` must be that tenant's issuer, else `401`, as for a JWT without `tenantId` and for every other credential. A
  public operation of the operator address (the token endpoint) answers there without a tenant; every other operation is
  `404`. `platform.publicScheme` (`https` by default) is the scheme of the tenants' issuers on that address.

  `createServiceCredentials` and `createPlatformClient` of `platform-sdk` take `internalUrl`: the token requests and every
  call go to that `https` origin, with a `fetch` that presents the service's client certificate; a credential is still
  sent only when its issuer is a tenant of `platformUrl`.

  The chart sets `internalAddress` to `<fullname>:<service.port>` with `mtls.enabled`. The Compose setup sets
  `internalAddress: platform:3000` and `publicScheme: http`.

- 31b5659: The React entry follows policy 07: it is `src/react.ts`, its hooks are in `src/hooks/`, the provider
  in `src/providers/`, and every export has its `@param` and `@returns`. The sub-path
  `@fundusstack/platform-sdk/react` stays. Breaking: the types `PlatformClientScope`,
  `PlatformQueryScope` and `PlatformClientProviderProps` are `IPlatformClientScope`,
  `IPlatformQueryScope` and `IPlatformClientProviderProps`. The hooks behave as before; they no longer
  use type assertions.

### Patch Changes

- 17a6c7f: The description of creating a webhook subscription says which addresses are refused with a way out.

## 0.11.0

### Minor Changes

- da09422: A product's manifest with `version`, `module`, `navigation`, `slots` or `events` makes the product `incompatible`. The
  `products` and `tenant-products` resources no longer have a `version`, since the manifest no longer has one.

## 0.10.0

### Minor Changes

- 5c4ce08: Breaking: every method of the client returns a `Promise` of an `IResult` whose error is an `ApiError` (re-exported
  from `@fundusstack/api-client`, with `ApiErrorObject`) instead of rejecting with a `FundusError`, and `list`
  iterations yield one result per item. `PlatformTransport.credential()` returns an `IResult`; a malformed JWT given to
  `forwardedJwt` or `exchange`, and a client in the browser with a platform URL of another origin, fail on the first
  call instead of when created. An OAuth error of the token endpoint is kept in `errors` instead of `details.error`. The
  hooks of `@fundusstack/platform-sdk/react` keep throwing a `FundusError` in their queries, and the new `valueOrThrow`
  does the same in a host's or module's own `queryFn` and `mutationFn`.

### Patch Changes

- Updated dependencies [e4f2b38]
  - @fundusstack/api-client@0.3.0

## 0.9.0

### Minor Changes

- 15ca47c: **Breaking:** the authorisation API and `POST /events` decide by the permissions of the caller in SpiceDB, not by the
  kind of its credential.

  - `POST /authz/relationship-updates`, `DELETE /authz/relationships` and `POST /events` are only for services, with the
    service's own JWT (`client_credentials`). A person's JWT gets `403` `permission_missing`, whether a service forwards
    or exchanges it, so a product that writes relationships or delivers events with the JWT of a request must use its own.
  - `GET /authz/relationships` needs `platform.view_access` or the service's own JWT.
  - `POST /authz/evaluations` and `GET /authz/resources` answer about the caller only: a `subject` in a check or
    `filter[subject]` is `400`. Ask about a subject, also about yourself by name, with `POST /authz/subject-evaluations`
    or `GET /authz/subject-resources`. They need `platform.view_access` or a service that the tenant has enabled, so a
    disabled product can no longer ask.
  - `POST /events` refuses a caller that may not deliver events with the code `permission_missing` instead of
    `forbidden`.
  - The platform stores the permissions of services as relationships: `tenant#service@service_account:<slug>` for every
    installed product in every tenant, also in existing ones at its next start, and
    `product_namespace:<namespace>#writer@service_account:<slug>`, the namespace a service writes.
  - `@fundusstack/platform-sdk`: `authz.check`, `checkMany` and `listResources` call the new operations when a subject
    is given.
  - `@fundusstack/authz`: the base schema of `composeSchema` has `tenant#service`, the definition `product_namespace` and
    the permissions of services, and refers to `platform.view_access`, which the catalogue must contain.
  - `@fundusstack/testing`: the fake platform behaves the same way.

  `fundus-mcp-gateway`, which consumes this API as a released package, must follow these changes when it updates.

- d4d03ec: **Breaking:** `POST /api/platform/v1/events` takes the events of service accounts, customer services included, and no
  longer lets the sender choose the event's id.

  - The request has no `id`; one is refused (`400`). The platform assigns a UUIDv7 and answers with it.
  - `Idempotency-Key` is required (1 to 255 characters), unique per tenant and producing service. The same content
    again is `200`, other content `409`.
  - The caller needs `platform.publish_events`, which the platform gives the service account of every configured service
    and the one a customer service names. Every other principal is `403 permission_missing`.
  - A customer service publishes only types that start with its own slug (`x-…`). No product slug may start with `x-`.
  - Customer services have an optional `serviceAccount` relationship, the account that delivers their events, and their
    events reach webhook subscriptions.

  `platform-sdk`: `events.publish(event, { idempotencyKey? })` sends the key (default: `event.id`) instead of the id and
  returns `{ status, id }` with the id the platform assigned. `CustomerService` has `serviceAccountId`, and the create
  and update inputs take it.

  `events-server`: `platformEventTarget` sends the outbox message id as `Idempotency-Key`.

  `testing`: the fake platform behaves like the platform, and `ReceivedPlatformEvent` has `idempotencyKey`.

  Services that consume `platform-sdk` or `events-server` as released packages (`fundus-mcp-gateway`) have to upgrade
  with the platform: earlier versions send an `id` and no `Idempotency-Key`, which this platform refuses (`400`).

- 4296ecd: The registry reads a product's manifest only at `<origin>/.well-known/fundus-manifest`; the earlier
  `<origin>/fundus-manifest.json` is no longer asked. A manifest with a member of the earlier format, such as
  `eventPrefix` or `apiRoutes`, makes the product `incompatible`, and event prefixes are no longer claimed.
  `GET /organization/products` no longer returns `module`, `navigation`, `commands` and `slotFills`: the host loads the
  module configuration from `GET /modules`.
- 8217e41: Operators delete a tenant in two steps (FUN-173). `PATCH /tenants/{id}` with `status: deletion_due` marks it: the
  tenant is shut like a suspended one, nothing is deleted, and `status: suspended` cancels. No sooner than 30 days later,
  `status: being_deleted` starts the final deletion, which cannot be cancelled. The platform emits
  `platform.tenant.purge_due`, and only once every entry of `platform.products` has confirmed with `POST
  /deletion-confirmations` that it deleted its data, the platform deletes the SpiceDB relationships, the data keys and
  every row of the tenant. There is no way around a missing confirmation; `unconfirmedServices` of the tenant shows
  which ones are missing.

  The tenant status has the two new values `deletion_due` and `being_deleted`, and the tenant resource the attributes
  `markedForDeletionAt`, `finalDeletionAllowedAt` and `unconfirmedServices`. The new setting
  `platform.durations.tenantDeletionPoll` (1 minute) is how often the platform looks for tenants it can delete. The
  database gets a migration.

  Before a tenant can be deleted, every product needs a credential (`secret` or `jwks`) and an internal subscription to
  `platform.tenant.purge_due`.

### Patch Changes

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0
  - @fundusstack/api-client@0.2.2

## 0.8.1

### Patch Changes

- Updated dependencies [f970adb]
  - @fundusstack/core@0.4.0
  - @fundusstack/api-client@0.2.1

## 0.8.0

### Minor Changes

- 20fbdaf: `createPlatformClient` has `notifications`, the in-app notifications of the signed-in user: `list` and `page` (sorted by
  `createdAt`, `filter: { read }`), `get(id)` with its `etag` and `update(id, { etag, read })`. The operations accept a
  session only, so they work with the `moduleFetch` transport. New types: `Notification`, `VersionedNotification`,
  `NotificationFilter`, `UpdateNotificationInput` and `NotificationsResource`.
- 928a411: `createServiceCredentials({ platformUrl, serviceSlug, authentication })` gets the JWTs of a service as policy § 9.7
  demands: `exchange(receivedJwt, { audience })` exchanges the JWT the service received for one of the receiver
  (`token-exchange`; the receiver sees the caller in `sub` and the service in `act`), and `forTenant(tenantId,
  { audience })` gets the service's own JWT for a tenant (`client_credentials`). `audience` is `platform` by default or
  another service of the installation. The service authenticates with `{ clientSecret }` (`client_secret_basic`) or
  `{ privateKey, keyId? }` (`private_key_jwt` with an `RS256`, `PS256` or `ES256` `CryptoKey`). JWTs are cached per
  received JWT or tenant and receiver and renewed ten seconds before they expire, as fits their 60 seconds; this default
  also applies to `createProductCredentials`. New types: `ServiceCredentials`, `ServiceCredentialsInput`,
  `ServiceClientAuthentication` and `ReceiverOptions`.

  `forwardedJwt`, `createProductCredentials`, `ProductCredentials` and `ProductCredentialsInput` are deprecated:
  replace `forwardedJwt(jwt)` with `credentials.exchange(jwt)` and `createProductCredentials` with
  `createServiceCredentials`. They go away together with the platform's acceptance of forwarded JWTs.

  `platformEventTarget` and `platformRelationshipTarget` of `events-server` take the credentials of either function.

  The fake platform of `testing` offers the token exchange grant and accepts the exchanged JWT of a caller at
  `/authz/*`, with the caller as default subject; the sample product exchanges instead of forwarding.

### Patch Changes

- a37d4c1: The generated OpenAPI types no longer cite ADRs in their comments.

## 0.7.0

### Minor Changes

- a3ce32a: Register and manage customer services in `service-platform`. A user with `platform.manage_services` registers a service
  with a slug that starts with `x-` and is unique in the organisation, its `https` URL and the PEM of the certificate
  authority of its server certificate: `GET`/`POST /organization/customer-services` and
  `GET`/`PATCH`/`DELETE /organization/customer-services/{id}` (table `registry_customer_service` with row-level security;
  registration, change and removal are `platform.customer_service.created`, `.updated` and `.deleted`). A slug taken in the
  organisation is `409` `customer_service_slug_taken`, which `core` adds to its error codes. `service-gateway` looks up the
  services of a tenant with `X-Fundus-Lookup: customer-services`. The platform SDK gets `customerServices` and the hooks
  `useCustomerServices` and `useCustomerService`.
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
- cca5348: **Breaking:** every operation of the platform API declares one valid
  `x-fundus-permission`, and a missing permission is `403` `permission_missing`.

  - The five operations that were open to every `member` need
    `platform.view_directory`, which the built-in role `member` holds:
    `GET /organization`, `/organization/products`, `/organization/products/{id}`,
    `/organization/permissions` and `/organization/permissions/{id}`.
  - A request whose principal lacks the permission of an operation on the
    organization or a collection is answered with `403` instead of `404` or an
    empty list. A resource that does not exist, or one of another tenant, is
    still `404`.
  - A user's own authenticator apps moved from `/organization/users/{id}/mfa…`
    to `/auth/mfa-factors…` (list, create, delete, verify and the recovery
    codes), without a user ID and with the session cookie only. The admin's
    `GET /organization/users/{id}/mfa` and `POST …/{mfaId}/reset` stay, need
    `platform.manage_users` and also accept only the session cookie.
  - `pnpm openapi:export` fails on any other value of `x-fundus-permission`.

- 8d201c2: Check the permission `operator` in SpiceDB and erase the credentials of removed operators.

  - `@fundusstack/authz`: `composeSchema` adds the definitions `operator` and `installation`. An `operator` is a `member` of the one object `installation:installation`, which gives it the permission `operator`.
  - The nine operations with `x-fundus-permission: operator` (`/tenants`, `/tenants/{id}`, the products of a tenant, `resend-owner-invitation`, `reset-owner-access`) now check that permission for the operator of the session and answer `403` (`permission_missing`) without it. Their documentation lists `403`; the check no longer depends on the kind of credential.
  - At every start the platform brings SpiceDB in line with `platform.operators`, under an advisory lock so replicas that start together do it one after the other: it writes the relationship of every configured address that is new and deletes the others, through the outbox of the operator partition. `/health/ready` means that it is applied. The id of an operator is derived from its address, so SpiceDB holds no address.
  - An address that was removed from `platform.operators` loses its sessions (`platform.session.revoked` with the reason `operator_removed`), its authenticator apps and its recovery codes at the next start. When the address is added again, the operator enrols a new app.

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

- 8ac8d3b: **Breaking:** every service of the installation is a service account of its own, and the token endpoint accepts
  `urn:ietf:params:oauth:grant-type:token-exchange` (RFC 8693).

  - `client_credentials` gives a service a JWT for itself with `sub` and `client_id` the slug of the service, not
    `product:<slug>`. `ProductPrincipal`, `ProductCredential` and the subject `product:<slug>` are gone; the service is
    the SpiceDB subject `service_account:<slug>`, a member of every tenant that has its product enabled.
  - A new parameter `audience` (default `platform`) names the receiver of `client_credentials`: the platform or another
    service that the tenant has enabled. A product that is not enabled still gets a JWT for the platform, so that it can
    delete its data.
  - `token-exchange` takes the JWT a service received (`aud` is that service) as `subject_token` and returns a JWT of
    another service or of the platform. It keeps `sub` and `tenantId`, names the calling service in `act` and
    `client_id`, and is valid 60 seconds. A `subject_token` issued to another service, an expired one, an unknown
    receiver and an application are refused.
  - `platform.products[]` takes `jwks`, the public keys of the service for `private_key_jwt`, next to `secret`.
  - `grant_types_supported` lists `urn:ietf:params:oauth:grant-type:token-exchange`.
  - `@fundusstack/testing`: the fake platform issues `sub: <slug>` instead of `product:<slug>`.

- b6efda1: Complete the tenant states and the operator endpoints of the platform.

  - A new tenant is `setting_up` (`TenantsAttributes.status` has a new value) until its
    relationships are written; the platform then emits `platform.tenant.ready` and the tenant
    becomes `active`. Suspending a `setting_up` tenant is `409`.
  - Suspending a tenant ends its sessions, tokens and OAuth authorisations
    (`platform.session.revoked` and `platform.token.revoked` with the reason `tenant_suspended`).
    Webhook deliveries of a tenant that is not active wait until it is active again.
  - New operator operations: `GET /tenants/{tenantId}/products`, `GET` and `PATCH`
    `/tenants/{tenantId}/products/{id}` (enable or disable a product, with `If-Match`) and
    `POST /tenants/{id}/resend-owner-invitation`. New events: `platform.tenant.ready`,
    `platform.tenant.owner_invitation_resent`, `platform.product.disabled`.
  - `syncEnabledProducts` writes SpiceDB only through the outbox under a per-tenant lock and
    deletes the relationships of a product that has no row, so a disabled product stays disabled.

### Patch Changes

- 6451ca1: Deny the permissions on a product's own resources while the product is not enabled for the tenant.

  - `POST /authz/evaluations` answers `false` for every check on a resource type `<namespace>/…` of a product that is not enabled for the tenant, and `GET /authz/resources` lists none, also when another service asks. Until now only the tenant-wide permissions of the product were denied, unless the product's schema fragment passed through one of them.
  - The relationships are kept: enabling the product again restores the earlier answers.
  - `@fundusstack/platform-sdk`: the descriptions of the two operations say so.

- 9b318f9: In-app notifications. An event of a product whose manifest declares its type in `notifications`, with an `audience`,
  notifies every user of that audience: `service-platform` keeps one notification per user with the manifest's `title`
  and `body` in English and German, and announces it on the realtime channel as `platform.notification.created`.

  A signed-in user lists their own with `GET /auth/notifications` (in their language, `filter[read]`), reads one with
  `GET /auth/notifications/{id}` and marks it read or unread with `PATCH`. No operation creates one. Notifications of a
  deleted user are removed, and all are deleted after `platform.durations.notificationRetention` (90 days). The generated
  OpenAPI types of `@fundusstack/platform-sdk` include the three operations.

- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.
- 4cb2603: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- 63c6dd0: The tests mock the network with MSW. The published code is unchanged.
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
- Updated dependencies [d62e3c0]
  - @fundusstack/core@0.3.0
  - @fundusstack/api-client@0.2.0

## 0.6.0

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

- 008d53c: `DELETE /organization/users/{id}` erases every trace of the user's address: the invitations are pseudonymised, authenticator apps, recovery codes and sign-ins are deleted, and sessions and token names lose their personal data. The platform also deletes sessions and sign-ins 30 days after they expired (`platform.durations.sessionRetention`).
- 1681358: A `code` of an error answer that is not in the error code registry is replaced
  by the code of its HTTP status (`internal` for a `FundusError` of another copy
  of `core`); the sent code stays in `details.errors` or the `cause`.
- Updated dependencies [1681358]
- Updated dependencies [1681358]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0
  - @funduslabs/api-client@0.1.1

## 0.5.0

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

## 0.4.0

### Minor Changes

- f92a536: The OpenAPI types know the `commands` of a product (`ProductCommand`) that `GET /organization/products` returns.
- ac6d715: New optional `licensing.salesEmail` in `fundus.config.yaml`: where organizations ask for a license. `GET /organization/products` returns it as `meta.salesEmail` when set.

### Patch Changes

- abf8a66: Organizations no longer manage their own licenses: only operators give, change and end them (`/tenants/{id}/licenses`). `POST /organization/licenses` and `PATCH /organization/licenses/{id}` are gone, and so is the permission `platform.manage_licenses`; a migration removes it from every role, and the platform deletes its SpiceDB relationships before it writes the new schema. License events go to the holders of `platform.manage_organization`. The platform SDK's OpenAPI types lose the two operations. In the console, "Products and licenses" is read-only and shown to those who manage the organization: no acquiring, plan changes, cancelling or renewing.
- 29e4a1d: There is no tenancy mode any more: one tenant or many is data. Every tenant stores its full address (`tenancy_tenant.host`, unique, `host` or `host:port`), and the tenant of a request is the one whose address is the `Host` header. The setting `platform.tenancy.mode` and `platform.baseUrl` are gone; `platform.operatorAddress` is the domain of its own where operators sign in and manage tenants, and `404` everywhere while it or `platform.operators` is not set; `platform.baseDomain` only completes the first part an operator enters (`POST /tenants` takes an optional `host`). The issuer of a tenant is `https://<tenant-host>/`. The migration gives existing tenants the placeholder address `<slug>.invalid`; set their real address in the database before they are served again. The server variable `baseHost` of the OpenAPI document is now `operatorHost`. The Helm chart and the Compose setup drop the mode and `baseUrl`: the chart takes `ingress.hosts` and `config.platform.operatorAddress`.

  Breaking in `@funduslabs/server`: `PlatformIssuers` is now `{ issuerOf(tenantId) }` instead of `{ mode, baseUrl }`, `PlatformJwtVerifierInput.platformUrl` is required, and the verifier accepts a token only when its `iss` is the issuer of the tenant that `tenantId` names.

  Known gaps: `@funduslabs/platform-sdk` still sends a tenant's API calls only to an issuer on the host of `platformUrl` or one subdomain below it, so a tenant at an unrelated address needs a follow-up in the SDK. The `iss` of a tenant is built with the scheme the request arrived with, as it was in `multi` mode.

## 0.3.0

### Minor Changes

- c13e459: Manage service accounts: `serviceAccounts.create` (with an optional `idempotencyKey`), `update` and `delete` (with the `ETag` of the account as the caller read it, refused with `412` when it changed since), `serviceAccounts.tokens` (`list`, `page`, `create` with the secret shown once, `revoke`), and the roles and permissions given to an account directly (`roles`, `addRoles`, `removeRoles`, `permissions`, `addPermissions`, `removePermissions`). Read service accounts carry `ownerId`. React hooks `useServiceAccountTokens`, `useServiceAccountRoles` and `useServiceAccountPermissions`.
- 1c1efb5: `webhookSubscriptions` and `webhookDeliveries`: the organisation's webhook subscriptions (list, get with `etag`, create and rotate the secret, shown once, update and delete with `If-Match`) and their delivery log with redelivery; React hooks `useWebhookSubscriptions`, `useWebhookSubscription` and `useWebhookDeliveries`.

### Patch Changes

- c0b0d2d: The types of the platform API document that enrolling an authenticator app again during a sign-in replaces the pending one and emits `mfa_factor.deleted`.
- 97d2a97: Regenerated types: `addTeamMembers` documents `403` `permission_not_held` (no escalation through team membership).

## 0.2.3

### Patch Changes

- 5eac86c: Build on `@funduslabs/api-client` for the JSON:API client core instead of an internal copy. No change in behaviour; `moduleFetch` and the shared types (`FetchFunction`, `ListInput`, `SortedListInput`, `ListOperations`, `PageCursor`, `RequestOptions`, `ModuleFetchTransport`) are re-exported from it, and `PlatformPage` is an alias of its `ResourcePage`.
- Updated dependencies [5eac86c]
  - @funduslabs/api-client@0.1.0

## 0.2.2

### Patch Changes

- 0512a3a: The generated types of `products` include `localizedName`, `module`, `navigation` and `slotFills`.

## 0.2.1

### Patch Changes

- d272382: `moduleFetch(usePlatform().fetch)`: a `FundusError` thrown by the module's `fetch` (an error answer, as `@funduslabs/module-sdk` throws it) keeps its code, status and details instead of becoming `unavailable`, also when it comes from the host's copy of `@funduslabs/core` in a federated remote.
- Updated dependencies [3538908]
  - @funduslabs/core@0.1.1

## 0.2.0

### Minor Changes

- 4613f4f: The `products` resource no longer has `manifestUrl`: product origins and manifest URLs stay with the platform (ADR G-0016 §6.3.5). The documented rule for event types is the product's `eventPrefix`.

## 0.1.0

### Minor Changes

- 2f994d8: Add the organisation resources `users`, `teams` (with members), `serviceAccounts`, `applications`, `licenses`, `permissions` and `roles` (with assignees), read-only, with filters, page iterators, single pages and abort signals; the browser transport `moduleFetch(usePlatform().fetch)`, limited to the page's own origin (`createPlatformClient` now takes a `ClientTransport`); and TanStack Query hooks in `@funduslabs/platform-sdk/react` whose query keys are scoped to the tenant and the principal. List iterators now fail on a malformed next link or a repeated cursor instead of stopping silently.
- 87908ad: Add `@funduslabs/platform-sdk`, the client of the platform API: forwarded JWT and product credential transports (one cached token per tenant, renewed before expiry), `authz` (evaluate, check, listResources, listRelationships, updateRelationships, deleteRelationships with ZedTokens and `Fundus-Consistency`), `events.publish`, JSON:API errors mapped to `FundusError` and page iterators.

### Patch Changes

- 4bb9888: `events.publish` keeps the `pseudonymous` marker of an actor (ADR 0015); the generated OpenAPI types follow the platform's actor schema.
- 6d681de: Regenerated `openapi/v1.ts`: the description of `getProtectedResourceMetadata` covers templated OAuth resources such as `/mcp/{virtualServer}`.
- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
