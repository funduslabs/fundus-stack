---
"@fundusstack/service-platform": minor
---

Every system mail goes through the mail service (`FUN-421`). The platform no longer knows SMTP: sign-in codes,
invitations (also those of the server commands `send-owner-invitation` and `reset-owner-access`), welcome mails and the
reminder of deletions are written into the encrypted mail queue and handed to the one mail service of the installation,
which may start after the platform: the mails wait for it until they expire.

**Breaking, removed without a transition:** the settings `platform.mail.smtp` (`host`, `port`, `tls`, `user`,
`password`) and with them the SMTP client (nodemailer). `platform.mail.service` (`url`, and `secret` as a reference such
as `${env:NAME}`) is now required; a configuration without it does not start. `platform.mail.from` and
`platform.mail.operatorLanguage` stay. An installation that sent over SMTP runs the SMTP mail service
(`service-smtp-mail`) with the same values and names it in `platform.mail.service`.

The commands `send-owner-invitation` and `reset-owner-access` now say that the invitation is queued for the mail
service, and no longer fail when a mail server does not answer.

The Helm chart `fundus-platform` includes the chart `service-smtp-mail`, switched on (`service-smtp-mail.enabled`), with
its SMTP server in `service-smtp-mail.config.smtp`; the platform finds it through `service-platform.mailService.url`
and reads the signing secret from the key `mail-signing-secret` of the installation's Secret
(`service-platform.mailService.secretRef`), which `secrets.generate` now creates as well. A mail service of your own is
used by turning the SMTP mail service off and setting `service-platform.mailService`. `service-platform.config.platform.mail.smtp`
is gone; bundled Mailpit now takes mails only from the SMTP mail service. The Compose setup runs the SMTP mail service
in front of Mailpit, on networks of its own that only the platform reaches, with `MAIL_SIGNING_SECRET` in `.env` (add it
to an existing `.env`) and `MAIL_SERVICE_URL` to name another mail service.
