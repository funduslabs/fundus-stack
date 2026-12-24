# @fundusstack/ext-service-smtp-mail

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
