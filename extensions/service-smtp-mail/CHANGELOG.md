# @fundusstack/ext-service-smtp-mail

## 0.92.1

### Patch Changes

- Updated dependencies [7f46fc4]
  - @fundusstack/platform-sdk@0.92.1
  - @fundusstack/server-sdk@0.92.1

## 0.92.0

### Patch Changes

- Updated dependencies [62aaa0e]
  - @fundusstack/platform-sdk@0.92.0
  - @fundusstack/server-sdk@0.92.0

## 0.91.0

### Patch Changes

- Updated dependencies [af4ad71]
  - @fundusstack/platform-sdk@0.91.0
  - @fundusstack/server-sdk@0.91.0

## 0.90.0

### Patch Changes

- Updated dependencies [90fbf23]
  - @fundusstack/platform-sdk@0.90.0
  - @fundusstack/server-sdk@0.90.0

## 0.89.0

### Patch Changes

- Updated dependencies [a0fc578]
  - @fundusstack/platform-sdk@0.89.0
  - @fundusstack/server-sdk@0.89.0

## 0.88.1

### Patch Changes

- Updated dependencies [3212551]
  - @fundusstack/server-sdk@0.88.1
  - @fundusstack/platform-sdk@0.88.1

## 0.88.0

### Patch Changes

- Updated dependencies [fbfe1a7]
  - @fundusstack/platform-sdk@0.88.0
  - @fundusstack/server-sdk@0.88.0

## 0.87.0

### Patch Changes

- Updated dependencies [f19edfd]
  - @fundusstack/platform-sdk@0.87.0
  - @fundusstack/server-sdk@0.87.0

## 0.86.0

### Patch Changes

- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
  - @fundusstack/server-sdk@0.86.0
  - @fundusstack/platform-sdk@0.86.0

## 0.85.0

### Patch Changes

- @fundusstack/server-sdk@0.85.0
  - @fundusstack/platform-sdk@0.85.0

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.2.6

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0
  - @fundusstack/config@0.4.14
  - @fundusstack/mail@0.1.3
  - @fundusstack/server@0.32.2

## 0.2.5

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0
  - @fundusstack/config@0.4.13
  - @fundusstack/mail@0.1.2
  - @fundusstack/server@0.32.1

## 0.2.4

### Patch Changes

- Updated dependencies [216669a]
  - @fundusstack/server@0.32.0

## 0.2.3

### Patch Changes

- Updated dependencies [5f1fa7f]
  - @fundusstack/server@0.31.0

## 0.2.2

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0
  - @fundusstack/mail@0.1.1
  - @fundusstack/config@0.4.12
  - @fundusstack/server@0.30.2

## 0.2.1

### Patch Changes

- Bundles the new versions of `@fundusstack/events-server`, `@fundusstack/platform-sdk`.

## 0.2.0

### Minor Changes

- 1754093: The chart `service-smtp-mail` works inside the platform chart `fundus-platform` (`FUN-421`): without
  `secrets.existingSecret` it reads its secrets from the installation's Secret `global.fundus.secretName`, and
  `config.smtp.host` may name a host with `{{ … }}`, such as the bundled Mailpit.

## 0.1.0

### Minor Changes

- 82f23e1: Adds the SMTP mail service, the first open-source extension: it takes the platform's system mails by the mail service
  contract, checks their signature with `@fundusstack/mail` and delivers each with HTML and plain text to an SMTP server
  (host, port, TLS, user and password as a reference). It answers a refused recipient for good and a wrong password, a
  server that is down or a temporary reply with try again later, sends a known ID only once per replica, and stores no
  mails. Image `ghcr.io/funduslabs/service-smtp-mail` and chart `service-smtp-mail`.
