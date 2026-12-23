---
"@fundusstack/ext-service-smtp-mail": minor
---

The chart `service-smtp-mail` works inside the platform chart `fundus-platform` (`FUN-421`): without
`secrets.existingSecret` it reads its secrets from the installation's Secret `global.fundus.secretName`, and
`config.smtp.host` may name a host with `{{ … }}`, such as the bundled Mailpit.
