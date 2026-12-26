# @fundusstack/mtls

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.6.10

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0
  - @fundusstack/config@0.4.14

## 0.6.9

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0
  - @fundusstack/config@0.4.13

## 0.6.8

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0
  - @fundusstack/config@0.4.12

## 0.6.7

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/config@0.4.11

## 0.6.6

### Patch Changes

- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0
  - @fundusstack/config@0.4.10

## 0.6.5

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0
  - @fundusstack/config@0.4.9

## 0.6.4

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0
  - @fundusstack/config@0.4.8

## 0.6.3

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0
  - @fundusstack/config@0.4.7

## 0.6.2

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0
  - @fundusstack/config@0.4.6

## 0.6.1

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0
  - @fundusstack/config@0.4.5

## 0.6.0

### Minor Changes

- ca9686a: `createMtlsFetch` closes a kept-alive connection after `IDLE_CONNECTION_TIMEOUT_MS` (1 s) unused, as the agents do, and sends a request once more on a new connection when its connection breaks before the answer (`ECONNRESET`, closed by the server) and the request can be replayed: an idempotent method or an `Idempotency-Key`, and a body that is not a stream. A call of `service-platform` through the gateway's way out, such as the fetch of a customer service's manifest, no longer fails with "The way out cannot be reached." when the gateway closes the connection at the same moment.

## 0.5.2

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0
  - @fundusstack/config@0.4.4

## 0.5.1

### Patch Changes

- d1d5798: The request options of `createMtlsFetch` are built by smaller functions (07 Code style § 7.9 (6)). Behaviour does not change.
- Updated dependencies [18a9249]
- Updated dependencies [6a740dd]
  - @fundusstack/config@0.4.2
  - @fundusstack/core@0.10.3

## 0.5.0

### Minor Changes

- bd45f3d: Kept-alive connections are closed after `IDLE_CONNECTION_TIMEOUT_MS` (1 s) unused. Node.js agents ignore the `Keep-Alive: timeout` a server announces, so a connection stayed open until the server closed it, and a request the gateway sent on it just then failed with `502` (`ECONNRESET`). `createMtlsAgent` and `createClientAgent` set the limit, and `IDLE_CONNECTION_TIMEOUT_MS` is exported.

## 0.4.0

### Minor Changes

- 065db6b: Breaking for `@fundusstack/mtls`: `IMtlsServerOptions` is `IMtlsServerSettings` (07 Code style § 7.6 (1): no `…Options` name). Its properties keep the names of the Node.js TLS options.

## 0.3.8

### Patch Changes

- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0
  - @fundusstack/config@0.4.1

## 0.3.7

### Patch Changes

- Updated dependencies [247031e]
  - @fundusstack/config@0.4.0

## 0.3.6

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/config@0.3.7
  - @fundusstack/core@0.9.1

## 0.3.5

### Patch Changes

- 24bcf6f: The source files lie in the folders of 07 Code style § 7.2 (`constants/`, `schemas/`, `services/`). The public API is unchanged.

## 0.3.4

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0
  - @fundusstack/config@0.3.5

## 0.3.3

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0
  - @fundusstack/config@0.3.4

## 0.3.2

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0
  - @fundusstack/config@0.3.3

## 0.3.1

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0
  - @fundusstack/config@0.3.2

## 0.3.0

### Minor Changes

- 9eddadd: The `fetch` of `createMtlsFetch` can stream a request body (a `ReadableStream` with `duplex: "half"`).

## 0.2.0

### Minor Changes

- a0d2546: Add certificates whose private key never leaves the process that uses it: `createCertificateRequest` and
  `signCertificateRequest` (the authority chooses subject, names and usages), `createRenewingCertificate` (renewed by
  request after two thirds of its life, the old one used meanwhile) and `createClientAgent`.

## 0.1.0

### Minor Changes

- 18e892a: New package for mutual TLS between the services of an installation: `createCertificateAuthority` and
  `issueCertificate` (ECDSA P-256), `revealPrivateKey` and `readPrivateKey` (keys are never reachable from an object, so
  logging one shows no key), `tlsFilesSchema` and `loadTlsIdentity` (certificate, key and authority from files that are
  read again when they change), `createMtlsServerOptions` and `isAuthorizedPeer` for a server that requires a client
  certificate, and `createMtlsAgent` and `createMtlsFetch` for clients that present one and refuse plain HTTP.
