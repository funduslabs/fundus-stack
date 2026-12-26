# @fundusstack/mail

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.1.3

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0
  - @fundusstack/events-server@0.12.4
  - @fundusstack/secrets@0.15.4

## 0.1.2

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0
  - @fundusstack/events-server@0.12.3
  - @fundusstack/secrets@0.15.3

## 0.1.1

### Patch Changes

- Updated dependencies [32d6e67]
- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/events-server@0.12.0
  - @fundusstack/core@0.19.0
  - @fundusstack/secrets@0.15.2

## 0.1.0

### Minor Changes

- 170b6f4: New package `@fundusstack/mail` (`FUN-417`): the open contract of the mail service through which the platform hands
  over its system mails, `mailService.v1.json` (version 1.0.0), with what both sides share. `createMailServiceClient`
  is the signed client of the platform (`status`, `send`); `receiveMail` and `verifyMailServiceRequest` check a request
  as a mail service must (Standard Webhooks signature within 5 minutes, the document, `data.id` equal to `webhook-id`,
  the expiry); `isMailExpired`, `mailSchema`, `MAIL_KINDS` and `MAIL_SERVICE_STATUS` complete it. The guide
  `.docs/mail-service.md` explains the contract to everyone who writes a mail service.

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/events-server@0.11.1
  - @fundusstack/secrets@0.15.1
