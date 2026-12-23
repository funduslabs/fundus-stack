# @fundusstack/mail

The contract of the **mail service**, through which the platform hands over its system mails (sign-in codes,
invitations, welcome mails, the reminder of deletions), and the code both sides share: the signed client that
`service-platform` posts with, and what a mail service needs to receive a mail. The platform knows neither SMTP nor
any mail provider; the one mail service of an installation does, whether it is an extension of Fundus or one a
customer writes.

How to write a mail service, in any language: [the guide](../../.docs/mail-service.md). The contract itself is
[`openapi/mailService.v1.json`](./openapi/mailService.v1.json), exported as `@fundusstack/mail/mailService.v1.json`.

| Export                            | Purpose                                                                                                                                                                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `receiveMail`                     | For a mail service: reads a `POST /mails` as the contract asks, signature first, then the document (`data.id` must equal `webhook-id`), then the expiry. An `IResult` of the `IMail`, or `unauthenticated` (401), `invalid_request` (400) or `mail_expired` (422) |
| `verifyMailServiceRequest`        | For a mail service: the Standard Webhooks signature of any request, `GET /status` included: headers present, timestamp within 5 minutes, one matching `v1` signature. `webhook-id`, or `unauthenticated`                                                          |
| `isMailExpired`                   | Whether `expiresAt` has come; a mail service that delivers from a queue of its own asks right before it sends                                                                                                                                                     |
| `MAIL_SERVICE_STATUS`             | The body a mail service answers `GET /status` with                                                                                                                                                                                                                |
| `createMailServiceClient`         | For `service-platform`: the signed client of the mail service, `status()` and `send(mail)`; `invalid_config` for an unusable URL or secret                                                                                                                        |
| `mailSchema`, `mailAddressSchema` | zod schemas of a mail and of an address with its display name                                                                                                                                                                                                     |
| `MAIL_KINDS`                      | The kinds of mail of version 1.0: `sign-in-code`, `invitation`, `welcome`, `deletion-reminder`                                                                                                                                                                    |
| `MAIL_SERVICE_CONTRACT_VERSION`   | The `info.version` of the contract this package implements, `1.0.0`                                                                                                                                                                                               |
| `MAIL_REQUEST_TOLERANCE_SECONDS`  | How far `webhook-timestamp` may be from the clock of the mail service: 300                                                                                                                                                                                        |
| Types                             | `IMail`, `IMailAddress`, `IMailKind`, `IMailServiceClient`, `IMailServiceClientConfig`, `IMailServiceFetch`, `IMailServiceStatus`, `IMailHandoverError`, `IReceiveMailArgs`, `IVerifyMailServiceRequestArgs`                                                      |

The signature is that of the webhooks of the platform: `signWebhook` and `verifyWebhookSignature` of
`@fundusstack/events-server`, with the secret of the configuration (`whsec_` and at least 24 bytes in base64).

## A mail service

A mail service is a service of its own, an extension (`extensions/service-<name>`) or one of a customer. Its route of
`POST /mails` hands the raw body and the headers to `receiveMail`, throws its error with `toHttpError` of `@fundusstack/server` (the HTTP layer answers it with the
status of the error code), and delivers the mail once per ID:

```ts
import { receiveMail } from "@fundusstack/mail";

const mail = receiveMail({
  secret,
  headers: Object.fromEntries(request.headers),
  body: await request.text(),
});
if (!mail.isOk) throw toHttpError(mail.error); // of @fundusstack/server
if (await alreadySent(mail.value.id)) return new Response(null, { status: 202 });
await deliver(mail.value); // the provider's error decides: 422 mail_refused, 429 rate_limited or 503 unavailable
return new Response(null, { status: 202 });
```

The body must be the exact bytes received: the signature covers them. `receiveMail` drops members it does not know
and accepts kinds it does not know, as the contract requires of version 1. It never puts the content or an address
into an error. Remembering IDs is the mail service's own job: it keeps them at least until `expiresAt`.

## The platform

`createMailServiceClient` signs every request with a fresh timestamp and posts a mail with its ID as `webhook-id`, so a
mail that is posted again is recognised. `send` answers success when the mail is handed over (`2xx`), `mail_refused`
for good (`400`, `413`, `415`, `422`, or a mail outside the contract, which is not sent), and
`mail_service_unavailable` otherwise, with `retryAfterSeconds` when the mail service sent `Retry-After`. When to try
again, and when to give a mail up, is the caller's choice; the client neither waits nor retries. `status` answers the
version of the contract, `mail_service_auth_failed` when the mail service refuses the signature,
`mail_service_rejected` for an answer outside version 1, or `mail_service_unavailable`.

The URL must be HTTPS, or HTTP to an address inside the installation (`isInternalAddress` of `@fundusstack/secrets`);
requests time out after 10 seconds and never follow redirects.

## Versions of the contract

Within version 1, only new kinds of mail and new optional attributes are added. A change that breaks a mail service is
a new document `mailService.v2.json`. Once the document of version 1.0.0 or higher is on `main`, the push checks
(`pnpm openapi:breaking`) and `pnpm check:commits` run `oasdiff breaking` against it, as they do for the APIs of
released services.

## Tests

`pnpm --filter @fundusstack/mail test`: the signature (valid, wrong, missing, old, a changed body, several during a
change of the secret), the documents a mail service accepts and refuses, and the client against a mail service built
from this package, with every request and answer checked against the contract.
