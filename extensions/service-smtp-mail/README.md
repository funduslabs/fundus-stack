# service-smtp-mail

The SMTP mail service of Fundus, the first open-source extension (policy § 2.4). The platform hands every system mail,
such as a sign-in code or an invitation, to one mail service per installation ([Writing a mail
service](../../packages/server-sdk/README.md#mail), contract `packages/server-sdk/openapi/mailService.v1.json`). This service delivers
it to an SMTP server. It uses only the public contract through `@fundusstack/server-sdk/mail`, as any mail service of a customer
would.

The image is `ghcr.io/funduslabs/service-smtp-mail`, published for every version of this package. Its chart is
[`deploy/charts/service-smtp-mail`](../../deploy/charts/service-smtp-mail/README.md).

## Trust

The mails carry sign-in codes and invitations. Whoever can read them can sign in as the recipient. So this service, the
SMTP server and everyone who runs either of them must be trusted like the platform itself. The service writes no mail,
code or address to its logs, metrics or traces, and stores no mails.

## What it does

All paths are below `/api/smtp-mail/v1`. The OpenAPI document is [`openapi/v1.json`](openapi/v1.json).

| Request                                                 | Answer                                                                                                      |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `GET /health/live`, `GET /health/ready`, `GET /version` | its own, as JSON:API; ready once the process serves. A mail server that is down does not make it unready    |
| `GET /status` (signed)                                  | `200` with contract version 1 when the SMTP server answers (`EHLO`, TLS and login), otherwise `503`         |
| `POST /mails` (signed)                                  | `202` once the SMTP server has taken the mail, otherwise one of the answers [below](#answers-of-post-mails) |

The platform signs every request as a Standard Webhook with the signing secret both share. `receiveMail` and
`verifyMailServiceRequest` of `@fundusstack/server-sdk/mail` check the signature, its age, the media type and the document.

Every mail goes out as one message with two parts, HTML and plain text, from the sender the platform names, to the one
recipient, with `Content-Language` the language of the mail. The service renders, translates and decides nothing.
nodemailer may not read files or URLs while it builds the message.

## Answers of `POST /mails`

The platform tries again after a `401`, `429`, `503` or no answer within 10 s, and drops the mail after any other one.
The `detail` of an error never repeats the reply of the SMTP server, because the reply can name the recipient.

| Case                                                                                                  | Answer                         |
| ----------------------------------------------------------------------------------------------------- | ------------------------------ |
| The SMTP server took the mail, or a mail with this `id` was sent before ([below](#sending-only-once)) | `202`                          |
| No valid signature, or one too old                                                                    | `401` `unauthenticated`        |
| Not `application/vnd.api+json`                                                                        | `415`                          |
| More than 2 MiB                                                                                       | `413`                          |
| A document the contract does not allow                                                                | `400` or `422`                 |
| `expiresAt` has passed                                                                                | `422` `mail_expired`           |
| The SMTP server refused the recipient or the message for good (`5xx` to `RCPT TO`, `DATA` or the end) | `422` `mail_refused`           |
| Wrong user or password, no TLS while TLS is required, the server down or too slow, any `4xx` reply    | `503` `unavailable`, try later |

The service gives the SMTP server 9 s for a mail, so the platform hears the answer before its own 10 s run out. A
`503` is logged with the code of the failure (`EAUTH`, `ETLS`, `ECONNECTION`, …) and the reply code, never the reply.
The counter `fundus.smtp-mail.mails` counts the mails by `outcome` (`sent`, `duplicate`, `refused`, `failed`) and `kind`.

## Sending only once

The platform may send a mail again with the same `id`, for example when an answer is lost. Each replica remembers the
IDs it sent until their `expiresAt`, at most 100,000 of them, and answers a repeat with `202` without sending it again.
Two requests with the same ID at once share one delivery. Every message also carries the `Message-ID`
`<id@domain of the sender>`, so a mail server or client that removes duplicates by `Message-ID` sees one mail.

What remains: the memory belongs to one replica and is gone when it restarts. A repeat that reaches another replica,
or comes after a restart, is sent again. So is a mail whose `202` was lost, or whose delivery took longer than 9 s and
then succeeded after the service had already answered `503`. The recipient then gets the same mail twice, with the same
`Message-ID`. The service stores no mails, and keeps no shared state, so that it can run with several replicas and
nothing but the SMTP server holds a mail.

## Configuration

The service reads the entry `smtp-mail` of the section `extensions` of `fundus.config.yaml` (the file at
`FUNDUS_CONFIG`). Secrets are references such as `${env:NAME}` or `${file:/path}`, never values. The SMTP settings
are those `service-platform` read in `platform.mail.smtp` before it sent every mail through a mail service.

```yaml
extensions:
  smtp-mail:
    signingSecret: ${env:MAIL_SIGNING_SECRET}
    smtp:
      host: smtp.example.com
      port: 587
      tls: starttls
      isTlsRequired: true
      user: fundus
      password: ${env:SMTP_PASSWORD}
```

| Key                    | Default        | Meaning                                                                                                                        |
| ---------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `signingSecret`        | —              | Required: the signing secret of the platform's `mail` section, `whsec_` and at least 24 bytes in base64, as a reference        |
| `smtp.host`            | —              | Required: the host name of the SMTP server                                                                                     |
| `smtp.port`            | `587`          | Its port: 587 for STARTTLS, 465 for implicit TLS                                                                               |
| `smtp.tls`             | `starttls`     | `starttls`: plain first, then upgraded; `implicit`: TLS from the start                                                         |
| `smtp.isTlsRequired`   | `true`         | Whether every mail must go over TLS. `false` lets `starttls` send in plain text to a server without STARTTLS (warned at start) |
| `smtp.user`            | —              | The user name, when the server needs a login                                                                                   |
| `smtp.password`        | —              | The password of `user`, as a reference                                                                                         |
| `logLevel`             | `info`         | `debug`, `info`, `warn` or `error`                                                                                             |
| `telemetry.otlp`       | —              | OTLP export of traces and metrics (`endpoint`, `headers`, `exportInterval`, `sampleRatio`)                                     |
| `telemetry.prometheus` | `0.0.0.0:9464` | The Prometheus endpoint `GET /metrics` on a port of its own (`host`, `port`)                                                   |

The platform then names the service in its own `mail` section: the URL `http://<host>:3000/api/smtp-mail/v1` and the
same signing secret. The Compose setup and the platform chart include the service and do this already
([`deploy/compose`](../../deploy/compose/README.md#mail), [`fundus-platform`](../../deploy/charts/fundus-platform/README.md#mail)). An invalid configuration stops the service at start with `service not started` and the reason.

## Development

```bash
pnpm --filter @fundusstack/ext-service-smtp-mail build
pnpm --filter @fundusstack/ext-service-smtp-mail test:features   # builds the image, runs every scenario
pnpm --filter @fundusstack/ext-service-smtp-mail test:smoke      # the @smoke scenarios only
```

The service tests (`features/`) run the built image with Testcontainers against Mailpit: a mail with HTML and plain
text, a refused recipient, a wrong password, a server that is down, a server without TLS when TLS is required, a `4xx`
reply and the retry after it, the repeat of an ID, two replicas that write no file, and a search of the logs for the
code and the address. `SERVICE_SMTP_MAIL_IMAGE` runs them against an image that exists already.

They do not start the published `service-platform` image (policy § 6.3 (7)): the service makes no permission check and
calls nothing of the platform, so the tests sign the requests themselves, as the platform does, with the contract's
rules.
