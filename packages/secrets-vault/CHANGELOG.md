# @fundusstack/secrets-vault

## 0.3.1

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0
  - @fundusstack/config@0.4.4
  - @fundusstack/secrets@0.11.1

## 0.3.0

### Minor Changes

- e1dd700: Breaking: deprecated and frozen until removal; use the secret provider contract of `@fundusstack/secrets`
  (`createSecretProviderClient`) instead. The providers no longer implement `ISecretProvider` of `@fundusstack/secrets`,
  which is removed: call their `resolve` directly. `secrets-vault` exports what `resolve` returns as
  `VaultResolvedSecret`; `secrets-azure-key-vault` exports `AzureKeyVaultSecretProvider` and
  `AzureKeyVaultSecretReference`, and its `resolve` also takes the reference as text.

### Patch Changes

- Updated dependencies [e1dd700]
  - @fundusstack/secrets@0.11.0

## 0.2.16

### Patch Changes

- 149fd9d: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.
- Updated dependencies [149fd9d]
  - @fundusstack/config@0.4.3
  - @fundusstack/core@0.10.4

## 0.2.15

### Patch Changes

- cbf5ba6: `createVaultSecretProvider` is split into one function per operation (resolve, KV read, issue, renew, revoke), and the type assertion in the Vault client is gone (07 Code style § 7.7 (5), § 7.9 (1)). The API and its behaviour do not change.

## 0.2.14

### Patch Changes

- a4dccfd: Breaking for `@fundusstack/secrets`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`ISecretProvider`, `IResolvedSecret`, `IDataKeys`, `IOAuthTarget`, …); the arguments of a function are `I<Function>Args` (`DataKeysInput` → `ICreateDataKeysArgs`, …), and arguments several functions share have names of their own (`GrantInput` → `IGrantCall`, `DecryptSecretInput` → `IDecryptSecret`). Booleans: `ResolvedSecret.lease.renewable` → `isRenewable`, `RevokeGrantResult.revoked` → `isRevoked`, `OAuthTarget.issParameterSupported` → `isIssParameterSupported`, `allowLoopback` → `isLoopbackAllowed`. The OAuth `state` stores `isIssRequired` instead of `isr`, so an authorization started before the upgrade must be started again. `SecretError` and `KeyManagementError` are interfaces extending `IError`. The other packages and the platform follow the renames.
- Updated dependencies [a4dccfd]
  - @fundusstack/secrets@0.10.0

## 0.2.13

### Patch Changes

- Updated dependencies [c863729]
  - @fundusstack/secrets@0.9.0

## 0.2.12

### Patch Changes

- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0
  - @fundusstack/secrets@0.8.7
  - @fundusstack/config@0.4.1

## 0.2.11

### Patch Changes

- Updated dependencies [247031e]
  - @fundusstack/config@0.4.0

## 0.2.10

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/config@0.3.7
  - @fundusstack/secrets@0.8.6
  - @fundusstack/core@0.9.1

## 0.2.9

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0
  - @fundusstack/config@0.3.5
  - @fundusstack/secrets@0.8.4

## 0.2.8

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0
  - @fundusstack/secrets@0.8.3
  - @fundusstack/config@0.3.4

## 0.2.7

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0
  - @fundusstack/secrets@0.8.2
  - @fundusstack/config@0.3.3

## 0.2.6

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0
  - @fundusstack/config@0.3.2
  - @fundusstack/secrets@0.8.1

## 0.2.5

### Patch Changes

- Updated dependencies [5173baa]
  - @fundusstack/secrets@0.8.0

## 0.2.4

### Patch Changes

- Updated dependencies [5a19113]
  - @fundusstack/secrets@0.7.0

## 0.2.3

### Patch Changes

- Updated dependencies [a59678d]
  - @fundusstack/secrets@0.6.0

## 0.2.2

### Patch Changes

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0
  - @fundusstack/secrets@0.5.2
  - @fundusstack/config@0.3.1

## 0.2.1

### Patch Changes

- Updated dependencies [b55722d]
- Updated dependencies [f970adb]
  - @fundusstack/config@0.3.0
  - @fundusstack/core@0.4.0
  - @fundusstack/secrets@0.5.1

## 0.2.0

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
- ce5ffd6: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
- Updated dependencies [849f115]
- Updated dependencies [6138bcb]
- Updated dependencies [94a696b]
  - @fundusstack/core@0.3.0
  - @fundusstack/config@0.2.0
  - @fundusstack/secrets@0.5.0

## 0.1.2

### Patch Changes

- Updated dependencies [1681358]
- Updated dependencies [a94faa9]
- Updated dependencies [edb8908]
- Updated dependencies [9624b2d]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0
  - @funduslabs/secrets@0.4.0
  - @funduslabs/config@0.1.2

## 0.1.1

### Patch Changes

- Updated dependencies [3538908]
- Updated dependencies [db9e013]
  - @funduslabs/config@0.1.1
  - @funduslabs/core@0.1.1
  - @funduslabs/secrets@0.3.0

## 0.1.0

### Minor Changes

- 13d6446: Add `@funduslabs/secrets-vault`, the HashiCorp Vault `SecretProvider` over Vault's HTTP API: `vaultConfigSchema` for `fundus.config.yaml` (token, AppRole or Kubernetes auth with credentials by reference, allowed tenants, mount allowlist with `kv`/`dynamic` kinds and `{tenantId}` path prefixes, `cacheTtl`, `timeout`, `maxLeases`), and `createVaultSecretProvider` that resolves KV v2 references (current or pinned version, short in-memory cache) and dynamic secrets with their lease, plus `readDynamicSecret`, `renewLease` and `revokeLease`. Lease renewals and revocations are bound to the tenant the lease was issued to. Errors are `FundusError`s without secret values.

### Patch Changes

- Updated dependencies [13d6446]
  - @funduslabs/secrets@0.2.0
