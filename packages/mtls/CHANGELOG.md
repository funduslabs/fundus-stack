# @fundusstack/mtls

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
