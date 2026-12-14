# @funduslabs/auth

## 1.0.1

### Patch Changes

- Updated dependencies [1681358]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0

## 1.0.0

### Major Changes

- 4f707f8: Passwordless sign-in (ADR 0014). `AuthMethod` is now `email-code` (with an optional `breakGlassOnly` hint), `oidc` or `saml`; `password` and `magic-link` are removed, and `hasPasswordLogin` is replaced by `emailCodeMethod()` (new type `EmailCodeMethod`). `AuthProvider` loses `signInWithPassword` and is transitional until `@funduslabs/identity`. `Session` is for tenant users only (`principal.kind: "user"`) and gains the required fields `mfa` and `authenticatedAt`. Breaking for code that uses `password`, `magic-link`, `hasPasswordLogin` or `signInWithPassword`, or constructs a `Session`.

### Patch Changes

- 3538908: The README lists every export of the package, its types included.
- Updated dependencies [3538908]
  - @funduslabs/core@0.1.1

## 0.1.0

### Minor Changes

- 3c649ba: First release on GitHub Packages: shared TypeScript configurations (`@funduslabs/tsconfig`) and the `Principal`, `Session` and `AuthMethod` contracts, the `AuthProvider` extension point and role-based policies (`definePolicy`) (`@funduslabs/auth`).

### Patch Changes

- c7544a7: Docs: point the README to ADR 0014, which replaces password login with a one-time email code and MFA steps in the next major release.
- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
