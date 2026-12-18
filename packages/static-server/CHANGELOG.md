# @fundusstack/static-server

## 0.1.8

### Patch Changes

- Updated dependencies [bd45f3d]
  - @fundusstack/mtls@0.5.0

## 0.1.7

### Patch Changes

- Updated dependencies [065db6b]
  - @fundusstack/mtls@0.4.0

## 0.1.6

### Patch Changes

- d8d7c2a: The configuration type is `z.infer` of its schema (07 Code style § 7.7 (2)); the type is the same.

## 0.1.5

### Patch Changes

- af86488: Use the renamed types of `@fundusstack/core` (`IEventEnvelope`, `IActor`, `ILogger` and the others of 07 Code style § 7.6). No change in behaviour.
- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0
  - @fundusstack/config@0.4.1
  - @fundusstack/mtls@0.3.8

## 0.1.4

### Patch Changes

- Updated dependencies [247031e]
  - @fundusstack/config@0.4.0
  - @fundusstack/mtls@0.3.7

## 0.1.3

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/config@0.3.7
  - @fundusstack/mtls@0.3.6
  - @fundusstack/core@0.9.1

## 0.1.2

### Patch Changes

- 3ed1042: The source files lie in the folders of 07 Code style § 7.2 (`constants/`, `schemas/`, `services/`). The public API is unchanged.
- Updated dependencies [24bcf6f]
  - @fundusstack/mtls@0.3.5

## 0.1.1

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0
  - @fundusstack/config@0.3.5
  - @fundusstack/mtls@0.3.4

## 0.1.0

### Minor Changes

- 743f5f5: New package `@fundusstack/static-server` (`FUN-157`, part D): the server of the images that serve a build as static
  files, the host `app-platform` and the modules of products. With TLS files it serves only mutual TLS with the internal
  authority, answers `403` to a client without a certificate of it but the health checks, and reads renewed files
  without a restart. `runStaticServer` is the main function of such an image; `build:bundle` writes one file with every
  dependency for it.
