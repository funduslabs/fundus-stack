# @fundusstack/static-server

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.1.22

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0
  - @fundusstack/config@0.4.14
  - @fundusstack/mtls@0.6.10

## 0.1.21

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0
  - @fundusstack/config@0.4.13
  - @fundusstack/mtls@0.6.9

## 0.1.20

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0
  - @fundusstack/config@0.4.12
  - @fundusstack/mtls@0.6.8

## 0.1.19

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/config@0.4.11
  - @fundusstack/mtls@0.6.7

## 0.1.18

### Patch Changes

- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0
  - @fundusstack/config@0.4.10
  - @fundusstack/mtls@0.6.6

## 0.1.17

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0
  - @fundusstack/config@0.4.9
  - @fundusstack/mtls@0.6.5

## 0.1.16

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0
  - @fundusstack/config@0.4.8
  - @fundusstack/mtls@0.6.4

## 0.1.15

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0
  - @fundusstack/config@0.4.7
  - @fundusstack/mtls@0.6.3

## 0.1.14

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0
  - @fundusstack/config@0.4.6
  - @fundusstack/mtls@0.6.2

## 0.1.13

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0
  - @fundusstack/config@0.4.5
  - @fundusstack/mtls@0.6.1

## 0.1.12

### Patch Changes

- Updated dependencies [ca9686a]
  - @fundusstack/mtls@0.6.0

## 0.1.11

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0
  - @fundusstack/config@0.4.4
  - @fundusstack/mtls@0.5.2

## 0.1.10

### Patch Changes

- aa13bfa: `answerOf` is split into smaller functions, and `startStaticServer` reads its bound address without a type assertion (07 Code style § 7.7 (5), § 7.9 (6)); should the server be bound to no TCP port, it closes and returns `invalid_config` instead of failing on the address.
- Updated dependencies [18a9249]
- Updated dependencies [6a740dd]
- Updated dependencies [d1d5798]
  - @fundusstack/config@0.4.2
  - @fundusstack/core@0.10.3
  - @fundusstack/mtls@0.5.1

## 0.1.9

### Patch Changes

- 5894452: Every error is logged once, and no log entry or answer holds an error's message or a configured name (policy § 10.4 (3), § 10.6).

  - `@fundusstack/server`: `handleReadiness` takes `{ readinessChecks, logger }` (breaking: `logger` is new) and logs every failing check at `warn` (`readiness check failed`, `check`, and `error` for a check that rejects). A check that rejects is shown as `The readiness check <name> failed.` instead of its message.
  - `@fundusstack/events-server`: a failed outbox message stores the error's name and code as `last_error`, not its message.
  - `@fundusstack/static-server`: `service started` no longer names the configured URL.
  - `service-platform`: a tenant webhook delivery that dies is logged at `error` (`tenant webhook delivery is dead`). Log entries no longer name a configured product or internal subscriber, nor the reason of an unusable manifest; the registry entry of the product shows both. A start step that is not done yet no longer shows the message of its last failure in the readiness answer.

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
