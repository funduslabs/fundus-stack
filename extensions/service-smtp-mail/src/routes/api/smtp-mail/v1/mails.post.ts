import { describeOperation, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { useMailTransport } from "../../../../clients/useMailTransport.ts";
import { useSentMails } from "../../../../clients/useSentMails.ts";
import { useSmtpMailConfig } from "../../../../clients/useSmtpMailConfig.ts";
import { acceptMail } from "../../../../services/acceptMail.ts";
import { countMail } from "../../../../services/countMail.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createMail",
    tags: ["mails"],
    summary: "Hand over a mail",
    description:
      "`POST /mails` of the contract of the mail service (`mailService.v1.json` of `@fundusstack/server-sdk/mail`): one finished mail of the platform, signed as Standard Webhooks with `signingSecret`, its ID as `webhook-id`. The service checks the signature on the raw body, then the document and the expiry, and hands the mail to the mail server of `smtp`: from its sender to its recipient, HTML and plain text together as `multipart/alternative`, with `Content-Language` and a `Message-ID` made of the ID. `202` once the mail server accepted it. A known ID is answered `202` without sending the mail again, as long as the same replica sent it and has not restarted; a request for an ID being sent waits for that delivery. The service keeps no mail: nothing but the IDs of sent mails, in memory, until they expire. It answers within 9 seconds; a delivery that takes longer is answered `503` and may still reach the mail server.",

    parameters: [
      { $ref: "#/components/parameters/WebhookId" },
      { $ref: "#/components/parameters/WebhookTimestamp" },
      { $ref: "#/components/parameters/WebhookSignature" },
    ],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: {
            description:
              "`MailRequest` of `mailService.v1.json`: `data` of the type `mails` with the ID and the attributes of the mail.",
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { type: "string", const: "mails" },
                  id: { type: "string", format: "uuid" },
                  attributes: {
                    type: "object",
                    required: [
                      "kind",
                      "sender",
                      "recipient",
                      "subject",
                      "html",
                      "text",
                      "language",
                      "expiresAt",
                    ],
                    properties: {
                      kind: { type: "string", examples: ["sign-in-code"] },
                      sender: { type: "object" },
                      recipient: { type: "object" },
                      subject: { type: "string" },
                      html: { type: "string" },
                      text: { type: "string" },
                      language: { type: "string", examples: ["en"] },
                      expiresAt: { type: "string", format: "date-time" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    responses: {
      "202": {
        description: "Handed over: sent to the mail server now, or a known ID that is not sent again.",
      },
      "400": {
        description:
          "The document is malformed, or its ID is not `webhook-id` (`code`: `invalid_request`, with `source.pointer`). Refused for good.",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
      "401": {
        description:
          "Unsigned, signed with another secret or outside the five minutes (`code`: `unauthenticated`); nothing is sent.",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
      "413": {
        description: "The document exceeds 2 MiB (`code`: `request_too_large`). Refused for good.",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
      "415": {
        description:
          "The body is not `application/vnd.api+json` (`code`: `unsupported_media_type`). Refused for good.",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
      "422": {
        description:
          "`expiresAt` has passed (`code`: `mail_expired`), or the mail server refused the sender, the recipient or the message with a permanent reply (`5xx`, `code`: `mail_refused`). Refused for good.",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
      "503": {
        description:
          "Try again later (`code`: `unavailable`): the mail server cannot be reached, refuses TLS where it is required, refuses the user or password, answers with a temporary reply (`4xx`) or takes longer than 9 seconds. The reason is in `detail`, never the reply of the mail server.",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
    },
    security: [],
    "x-fundus-permission": "public",
    "x-fundus-protocol": "https://www.standardwebhooks.com/",
    "x-fundus-events": [],
  },
});

/** `POST /api/smtp-mail/v1/mails`: Hand over a mail. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "createMail" })],
  handler: async (event) => {
    const accepted = await acceptMail({
      request: event.req,
      secret: useSmtpMailConfig().signingSecret,
      transport: useMailTransport(),
      sentMails: useSentMails(),
    });
    if (!accepted.isOk) {
      const { error, kind } = accepted.error;
      if (kind !== undefined) countMail(error.code === "mail_refused" ? "refused" : "failed", kind);
      throw toHttpError(error);
    }
    countMail(accepted.value.outcome, accepted.value.kind);
    return new Response(null, { status: 202 });
  },
});
