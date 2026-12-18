# @fundusstack/static-server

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
