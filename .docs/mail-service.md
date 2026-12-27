# Writing a mail service

The platform sends its system mails, such as sign-in codes and invitations, through one **mail service** per
installation. The mail service is a small HTTP server that receives each finished mail from the platform and delivers
it: over SMTP, through the API of a mail provider, or any other way. Fundus ships an SMTP mail service; this guide is
for everyone who wants to write their own, in any language. Nothing here requires reading the code of Fundus.

The binding definition is the OpenAPI document
[`mailService.v1.json`](../packages/server-sdk/openapi/mailService.v1.json), published in the npm package
`@fundusstack/server-sdk` as `@fundusstack/server-sdk/mail/mailService.v1.json`. This guide explains it.

## Trust first

A mail of the platform carries **sign-in codes and invitation links**. Whoever can read them can sign in as the
recipient or join a tenant in their name. The mail service, the provider it hands the mail to, and everyone who
operates either of them can read them. A mail service therefore **must be trusted like the platform itself**:

- run it inside the installation, or at a provider you would also trust with the platform;
- never write the content, the subject or the addresses of a mail to a log, a metric, an error message or a store
  that outlives the delivery;
- protect its signing secret like the other secrets of the installation.

## What the platform sends

The operator configures, in the section `mail` of the configuration of the installation, the URL of the mail service
and a signing secret. The platform calls two operations, relative to that URL:

| Operation     | When                                                           |
| ------------- | -------------------------------------------------------------- |
| `GET /status` | At any time, to learn whether mails can go out. Sends nothing. |
| `POST /mails` | Once for each mail, again until it is handed over or expired.  |

The URL is HTTPS, or plain HTTP to an address inside the installation, such as `http://my-mail-service:3000/v1`. With
that URL the platform calls `http://my-mail-service:3000/v1/status` and `http://my-mail-service:3000/v1/mails`.

A mail is one JSON:API document, of the media type `application/vnd.api+json`:

```json
{
  "data": {
    "type": "mails",
    "id": "01941f2e-8c5a-7b3e-9f10-3c2d1e0a4b5c",
    "attributes": {
      "kind": "sign-in-code",
      "sender": { "address": "no-reply@fundus.example", "name": "Fundus" },
      "recipient": { "address": "ada@example.com", "name": "Ada Lovelace" },
      "subject": "Your sign-in code",
      "html": "<!doctype html><html>…</html>",
      "text": "Your sign-in code is 123456. It is valid for 10 minutes.",
      "language": "en",
      "expiresAt": "2026-12-23T12:10:00Z"
    }
  }
}
```

| Member      | Meaning                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------------------- |
| `id`        | The ID of the mail, a UUID. The same on every attempt, and the same as the header `webhook-id`.      |
| `kind`      | What the mail is for: `sign-in-code`, `invitation`, `welcome` or `deletion-reminder`. More may come. |
| `sender`    | The address the mail is from, as the operator configured it, and an optional display name.           |
| `recipient` | The one person the mail is for: an address and an optional display name.                             |
| `subject`   | The subject line, ready to use.                                                                      |
| `html`      | The body as a complete HTML document with inline styles and no external resources.                   |
| `text`      | The same body as plain text. Send both, as `multipart/alternative`.                                  |
| `language`  | The language of the mail as a BCP 47 tag, such as `en` or `de`, for the header `Content-Language`.   |
| `expiresAt` | After this moment the mail must not be sent anymore: a sign-in code is useless after its 10 minutes. |

Every mail is finished: the mail service renders, translates and decides nothing about its content.

## Checking the signature

Every request, `GET /status` included, is signed as [Standard Webhooks](https://www.standardwebhooks.com/) prescribe.
Libraries that check it exist for many languages (look for `standardwebhooks`); use one rather than writing your own.

| Header              | Value                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `webhook-id`        | The ID of the request; for `POST /mails` the ID of the mail                               |
| `webhook-timestamp` | When the platform signed the request, in seconds since the epoch                          |
| `webhook-signature` | `v1,` and the signature in base64; several, separated by spaces, while the secret changes |

The signature is the HMAC-SHA256 of `<webhook-id>.<webhook-timestamp>.<body>`, keyed with the bytes of the secret
after `whsec_` (base64-decoded). For `GET /status` the body is empty. Check it against the **raw bytes** of the body,
before you parse them, and compare in constant time. Answer `401` and do nothing else when:

- one of the three headers is missing;
- `webhook-timestamp` is more than 5 minutes away from your clock, so a recorded request cannot be replayed later;
- no signature in `webhook-signature` matches.

A mail service written in TypeScript can use `receiveMail` of `@fundusstack/server-sdk/mail`, which does all of this and checks
the document as well ([README](../packages/server-sdk/README.md#mail)).

## Answering

| Answer                                       | Meaning for the platform                                                                          |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `202`, any body                              | **Handed over.** The mail is yours now; the platform deletes its copy.                            |
| `400` `invalid_request`                      | **Refused for good:** the document is malformed. Not posted again.                                |
| `422` `mail_expired`                         | **Refused for good:** `expiresAt` has passed. Not posted again.                                   |
| `422` `mail_refused`                         | **Refused for good:** this mail can never be delivered, such as a recipient your provider blocks. |
| `401` `unauthenticated`                      | **Try again later.** The operator has to fix the secret.                                          |
| `429` `rate_limited` with `Retry-After`      | **Try again later**, not before `Retry-After` seconds.                                            |
| `503` `unavailable`, `Retry-After` optional  | **Try again later**: you or your provider cannot send now.                                        |
| Any other status, or no answer in 10 seconds | **Try again later.**                                                                              |

`413` and `415` refuse a mail for good as well. An error answer is a JSON:API error document
(`{"errors":[{"status":"422","code":"mail_refused","title":"Mail refused","detail":"…"}]}`) whose `detail` never repeats
the content or an address of the mail.

How long the platform waits before it tries again is its own decision, and it never tries after `expiresAt`. Use
`Retry-After` when you know better, for example from the rate limit of your provider.

`GET /status` answers `200` with the version of the contract you implement, `401` for a wrong signature, or `503` when
you cannot send now:

```json
{ "meta": { "status": "ok", "contractVersion": "1.0.0" } }
```

## Rules

1. **Check the signature** of every request before you read its body, as above.
2. **Be idempotent by the ID.** The platform delivers at least once: when an answer is lost, the same mail arrives
   again with the same ID. Remember the IDs you have accepted at least until their `expiresAt`, and answer a known ID
   with `202` without sending it again.
3. **Send nothing after `expiresAt`.** Answer an expired mail with `422` `mail_expired`. If you queue mails yourself,
   check `expiresAt` again right before you send, and drop what has expired.
4. **Never log content or addresses.** Log the ID, the kind and the outcome; nothing more.
5. **Answer within 10 seconds.** If delivery takes longer, accept the mail with `202` and deliver it afterwards; from
   then on, a failed delivery is yours to retry until `expiresAt`.
6. **Accept what you do not know.** Deliver a mail of a kind you do not know like any other, and ignore members of the
   document you do not know.

## Using it in an installation

The platform needs exactly one mail service; without it nobody can sign in. The Compose setup and the Helm chart of the
platform include the SMTP mail service of Fundus, switched on, which hands every mail to an SMTP server: give it your
mail server ([Compose](../deploy/compose/README.md#mail), [chart](../deploy/charts/fundus-platform/README.md#mail)).

Your own mail service replaces it by configuration alone:

1. Run it where the platform reaches it, and only the platform: in the same Compose project or cluster over HTTP to a
   name without a dot, or anywhere over HTTPS.
2. Give it and the platform the same signing secret, `whsec_` and at least 24 random bytes in base64, as a secret, never
   in a file of the configuration.
3. Set the URL in the section `mail` of the platform's configuration and turn the SMTP mail service off: in Compose
   `MAIL_SERVICE_URL` and `MAIL_SIGNING_SECRET` in `.env` and `--scale smtp-mail=0`; in the chart
   `service-platform.mailService` and `service-smtp-mail.enabled: false`.

```yaml
platform:
  mail:
    from: Fundus <no-reply@example.com>
    service:
      url: https://mail.example.com/fundus
      secret: ${env:MAIL_SIGNING_SECRET}
```

Mails the platform wrote while no mail service answered wait in its queue and go out once yours takes them, until
they expire.

Check it with a test mail before anybody needs it: the server command `send-test-mail <email>` of the platform sends a
mail of the kind `test` straight to your mail service and says whether it accepted it, or whether the address or the
secret is wrong or your mail service refused it ([service README](../apps/service-platform/README.md#server-commands)).
Your mail service delivers it like any other kind (rule 6). The alerts of the chart then watch the platform's queue
for mails that wait too long or are lost ([chart](../deploy/charts/fundus-platform/README.md#mail)).

## Versions

The contract has a version, `info.version` of the document, and your mail service names the version it implements in
`GET /status`. Within version 1, Fundus only adds what existing mail services do not notice when they follow rule 6:
new kinds of mail and new optional attributes. Anything that would break a mail service of version 1 becomes a new
document, `mailService.v2.json`, and the platform keeps speaking version 1 to a mail service that names version 1.

## Checklist

- [ ] `POST /mails` and `GET /status` below one URL, HTTPS or inside the installation.
- [ ] The Standard Webhooks signature is checked on the raw body, with a tolerance of 5 minutes.
- [ ] A known ID is answered `202` and not sent again.
- [ ] Nothing is sent after `expiresAt`; an expired mail is answered `422` `mail_expired`.
- [ ] HTML and plain text are sent together, from the sender of the mail, with `Content-Language`.
- [ ] Every answer is one of the table above, within 10 seconds.
- [ ] `send-test-mail` of the platform reports the test mail as accepted.
- [ ] No content, subject or address in any log, metric or error.
- [ ] The operator knows that this mail service, and its provider, can read sign-in codes.
