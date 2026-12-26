# @fundusstack/secrets

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.15.4

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0

## 0.15.3

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0

## 0.15.2

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0

## 0.15.1

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0

## 0.15.0

### Minor Changes

- 2267af1: Add the entry `@fundusstack/secrets/reference` with the helpers of `secret://` references alone (`parseSecretUri`, `formatSecretUri`, `isSecretName`, `isSecretPath`, `ISecretUri`), which also runs in a browser.

### Patch Changes

- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0

## 0.14.2

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0

## 0.14.1

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0

## 0.14.0

### Minor Changes

- e097c6e: The contract of secret sources replaces the secret provider. `openapi/secretSource.v1.json` (exported as `@fundusstack/secrets/secretSource.v1.json`) is the open contract through which the platform reads secrets from a customer's system: `GET /status`, `GET /secret-entries?filter[path]=…` with cursor pagination, and `POST /secret-resolutions` for up to 100 `{ path, name }` with a result per entry in `meta.secret`. Every call carries a JWT of the platform with the URL of the source as `aud`, a `tenantId` and an `exp` of at most 60 seconds.

  - `createSecretSourceClient` is its typed client for `service-platform`: `status`, `listSecretEntries` and `resolve` (in batches of 100), with `secretSourceUrlSchema` and `isInternalAddress` for the URL (HTTPS, or HTTP inside the cluster), `SECRET_SOURCE_CONTRACT_VERSION` and `SECRET_RESOLUTION_BATCH_SIZE`.
  - `parseSecretUri`, `formatSecretUri`, `secretUriSchema` and `ISecretUri` handle the references products store, `secret://<folder>/<NAME>`; `isSecretName` and `isSecretPath` check names and paths.
  - `ISecretResolver` resolves `secret://` references; the `clientSecret.reference` of a pre-registered OAuth client is one.

  Breaking: removed are `secretProvider.v1.json`, `createSecretProviderClient`, `secretProviderSchema`, `SECRET_PROVIDER_AUDIENCE`, `ISecretProviderClientConfig`, `ISecretProviderFetch`, `ISecretProviderFetchInit` and `ISecretProviderTokenRequest`, and the `vault://` references: `parseSecretReference`, `formatSecretReference`, `secretReferenceSchema` and `ISecretReference`.

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0

## 0.13.1

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0

## 0.13.0

### Minor Changes

- 4f7a1a6: `createSecretProviderClient` takes a `fetch` (`ISecretProviderFetch`) to send its request with instead of the
  global one. In an installation with mutual TLS between its services, pass `createMtlsFetch(identity).fetch` of
  `@fundusstack/mtls`, so the provider sees the service's client certificate instead of refusing the request with
  `403`.

## 0.12.0

### Minor Changes

- 7febcf6: The secret provider gets JWTs of its own audience, `secret-provider` (`SECRET_PROVIDER_AUDIENCE` of `@fundusstack/secrets`).

  - `@fundusstack/service-platform`: the client credentials grant issues a service's JWT for `audience=secret-provider`; token exchange, `jwt-bearer` and the tokens of a tenant's service accounts never do (`invalid_target`). No product may be named `secret-provider`.
  - `@fundusstack/secrets`: `createSecretProviderClient` calls `token` with `{ tenantId, audience: "secret-provider" }` (`ISecretProviderTokenRequest`); the contract names the audience and a `401` for any other. Pass the audience on, e.g. `token: ({ tenantId, audience }) => serviceCredentials.forTenant(tenantId, { audience }).credential()`.
  - Breaking for `@fundusstack/testing`: `startFakeSecretProvider` answers `401` to a token whose `aud` is not `secret-provider`. The fake platform issues such JWTs for client credentials.
  - `@fundusstack/platform-sdk`: the generated types describe the new audience.

## 0.11.2

### Patch Changes

- 9e3c5cb: Breaking for `@fundusstack/core`: the error code `secret_lease_invalid` is gone. Its only user, the deprecated `@fundusstack/secrets-vault`, is removed together with `@fundusstack/secrets-azure-key-vault`; both are no longer published. Resolve secret references through the secret provider contract (`createSecretProviderClient` of `@fundusstack/secrets`). The description of `@fundusstack/secrets` names that client instead of the removed `SecretProvider` interface.
- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0

## 0.11.1

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0

## 0.11.0

### Minor Changes

- e1dd700: Breaking: secret references are resolved only through the secret provider contract (`createSecretProviderClient`).
  Removed: `createSecretResolver`, `ISecretProvider`, `IAnySecretProvider` and `ISecretScheme`; the `azkv://` scheme
  and `IAzureKeyVaultSecretReference`; and `version`, `expiresAt` and `lease` of `IResolvedSecret`, which now holds only
  `value`. `IVaultSecretReference` is now `ISecretReference`, and `parseSecretReference`, `formatSecretReference` and
  `secretReferenceSchema` accept only `vault://<mount>/<path>[?version=<n>]#<field>`.

## 0.10.3

### Patch Changes

- ec38953: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.

## 0.10.2

### Patch Changes

- d34aff8: Split the long and complex functions of the OAuth client, the secret provider client, transit key management and the secret helpers, and replace the type assertions with zod schemas, type guards and `Reflect.get`. No change to behaviour or the public API.

## 0.10.1

### Patch Changes

- 7ae255d: Types of validated data come from their schema (07 Code style § 7.7 (2)): `ITokenResponse`, `IFileKeyManagementConfig`, `ITransitKeyManagementConfig` and `IKeyRingConfig` are `z.infer` of their schemas. The types keep their shape.
- Updated dependencies [5632db4]
  - @fundusstack/core@0.10.2

## 0.10.0

### Minor Changes

- a4dccfd: Breaking for `@fundusstack/secrets`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`ISecretProvider`, `IResolvedSecret`, `IDataKeys`, `IOAuthTarget`, …); the arguments of a function are `I<Function>Args` (`DataKeysInput` → `ICreateDataKeysArgs`, …), and arguments several functions share have names of their own (`GrantInput` → `IGrantCall`, `DecryptSecretInput` → `IDecryptSecret`). Booleans: `ResolvedSecret.lease.renewable` → `isRenewable`, `RevokeGrantResult.revoked` → `isRevoked`, `OAuthTarget.issParameterSupported` → `isIssParameterSupported`, `allowLoopback` → `isLoopbackAllowed`. The OAuth `state` stores `isIssRequired` instead of `isr`, so an authorization started before the upgrade must be started again. `SecretError` and `KeyManagementError` are interfaces extending `IError`. The other packages and the platform follow the renames.

## 0.9.0

### Minor Changes

- c863729: Breaking: `createOAuthConnectionClient` requires `wayOut` (policy § 9.5 (6)). Every request to an OAuth target leaves through the way out of `service-gateway`, which checks the address it connects to; the client never connects to a target itself. The client's own address checks are gone: it refuses only loopback hosts (unless `allowLoopback`), and a private address is the way out's to refuse (`oauth_url_forbidden`). Pass `createWayOutFetch` of `@fundusstack/server` with the tenant's JWT for `gateway`.

## 0.8.7

### Patch Changes

- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0

## 0.8.6

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [f2f7f17]
  - @fundusstack/core@0.9.1

## 0.8.5

### Patch Changes

- e6ae279: The source files lie in the folders of 07 Code style § 7.2 (`modules/keyManagement/`, `modules/oauth/`, `modules/secretProvider/`, and `constants/`, `schemas/`, `services/` for the shared encryption code). The public API is unchanged.

## 0.8.4

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0

## 0.8.3

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0

## 0.8.2

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0

## 0.8.1

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0

## 0.8.0

### Minor Changes

- 5173baa: `createOAuthConnectionClient` takes `wayOut`: with it every call to a target leaves through `service-gateway`, the
  service connects to no URL a tenant entered, and the gateway decides which addresses are reached, private ones
  included. Without it nothing changes.

## 0.7.0

### Minor Changes

- 5a19113: Breaking: every function that can fail returns an `IResult` (a `Promise` of one when asynchronous) instead of throwing
  a `FundusError`: `createKeyRing`, `encryptSecret`, `decryptSecret`, `needsReEncryption`, `reEncryptSecret`,
  `createKeyManagement`, `createFileKeyManagement`, `createTransitKeyManagement`, `createSecretResolver`,
  `createSecretProviderClient` and `createOAuthConnectionClient`. So do the methods of `KeyManagement`, of `DataKeys`
  (`keyRingOf`, `rotate`, `rewrap`; `remove` is unchanged), of `SecretResolver` and of `OAuthConnectionClient` (also the new `encryptClientSecret`, `reEncryptGrant` and
  `reEncryptClientSecret`); an own
  `KeyManagement` must return results too. A `SecretProvider`'s `resolve` may still reject: `createSecretResolver`
  turns that into an error with the provider's code. What an error held in `details` (the OAuth error code, the origin
  of a refused URL) is now its `cause`, and `encryption_key_unknown` names the key id only in its `detail`.

## 0.6.0

### Minor Changes

- a59678d: The OAuth connection client works with the data key of a tenant: make one
  client per tenant with `keyRing: await dataKeys.keyRingOf(tenantId)`. New:

  - `previousKeyRings` in the configuration: key rings that only decrypt, such
    as the installation's key ring that encrypted tokens before data keys.
  - `reEncryptGrant` and `reEncryptClientSecret` move stored tokens and client
    secrets to the active key with the same binding, and return the same object
    when there is nothing to move.
  - `encryptClientSecret` stores the secret of a pre-registered client
    encrypted instead of as a secret reference, bound to its tenant, issuer and
    client id.

  Nothing changes for a client without `previousKeyRings`.

## 0.5.2

### Patch Changes

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0

## 0.5.1

### Patch Changes

- Updated dependencies [f970adb]
  - @fundusstack/core@0.4.0

## 0.5.0

### Minor Changes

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

### Patch Changes

- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.
- 6138bcb: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- 94a696b: The tests mock the network with MSW. The published code is unchanged.
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
  - @fundusstack/core@0.3.0

## 0.4.0

### Minor Changes

- a94faa9: Envelope encryption: `createDataKeys` keeps one data key per tenant (and one
  of the installation), wrapped by an exchangeable key management interface,
  with implementations for a key file and for the transit engine of OpenBao and
  HashiCorp Vault (`keyManagementSchema`, `createKeyManagement`).
- 9624b2d: Secret provider: the HTTP contract through which a service reads a secret of a
  customer (`openapi/secretProvider.v1.json`), its client
  `createSecretProviderClient`, which is a `SecretResolver` and refuses every
  reference without a configured address, and `secretProviderSchema` for that
  setting.

### Patch Changes

- Updated dependencies [1681358]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0

## 0.3.1

### Patch Changes

- 45b4c15: README: link the Azure Key Vault provider `@funduslabs/secrets-azure-key-vault` next to the Vault provider.

## 0.3.0

### Minor Changes

- db9e013: Add `createOAuthConnectionClient`: OAuth per person to a target system. It covers discovery (RFC 9728, RFC 8414), Dynamic Client Registration (RFC 7591) or a pre-registered client with a secret reference, the authorization code flow with S256 PKCE, a single-use `state` bound to tenant, person and browser session, and the resource indicator (RFC 8707). Refresh with rotation, `invalid_grant` detection and revocation (RFC 7009) are included. Tokens come back encrypted with the key ring.

### Patch Changes

- 3538908: The README lists every export of the package, its types included.
- Updated dependencies [3538908]
  - @funduslabs/core@0.1.1

## 0.2.0

### Minor Changes

- 13d6446: Vault references may pin a KV v2 version: `vault://<mount>/<path>?version=<n>#<field>` (`VaultSecretReference.version`). References without a version are unchanged.

## 0.1.0

### Minor Changes

- 2445d37: Add `@funduslabs/secrets`: a key ring from `fundus.config.yaml` (`keyRingSchema`, `createKeyRing`, `generateDataKey`), `encryptSecret`/`decryptSecret` with AES-256-GCM, a key id and associated data that binds a ciphertext to its tenant and row, rotation with `needsReEncryption` and `reEncryptSecret`, `vault://` and `azkv://` secret references (`parseSecretReference`, `formatSecretReference`, `secretReferenceSchema`), the `SecretProvider` interface with `createSecretResolver`, and `redactSecrets` for logs.

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
