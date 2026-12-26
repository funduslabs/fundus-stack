import { MAIL_SERVICE_STATUS, verifyMailServiceRequest } from "@fundusstack/server-sdk/mail";
import { describeOperation, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { useMailTransport } from "../../../../clients/useMailTransport.ts";
import { useSmtpMailConfig } from "../../../../clients/useSmtpMailConfig.ts";
import { checkMailServer } from "../../../../services/checkMailServer.ts";
import { headersOf } from "../../../../services/headersOf.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getStatus",
    tags: ["mails"],
    summary: "Whether mails can go out",
    description:
      "`GET /status` of the contract of the mail service (`mailService.v1.json` of `@fundusstack/server-sdk/mail`), with the URL `http://<service>/api/smtp-mail/v1` in `mail` of the platform. Signed as Standard Webhooks with an empty body and `signingSecret`; the signature is the only credential. The service connects to the mail server, with TLS as `smtp.tls` and `smtp.isTlsRequired` ask, and signs in with `smtp.user`, without sending anything: `200` with the version of the contract when that works, `503` `unavailable` when it does not, with the reason in `detail`.",

    parameters: [
      { $ref: "#/components/parameters/WebhookId" },
      { $ref: "#/components/parameters/WebhookTimestamp" },
      { $ref: "#/components/parameters/WebhookSignature" },
    ],
    responses: {
      "200": {
        description:
          "The mail server would take mails now; the version of the contract the service implements.",
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
        content: {
          "application/vnd.api+json": {
            schema: {
              type: "object",
              required: ["meta"],
              properties: {
                meta: {
                  type: "object",
                  required: ["status", "contractVersion"],
                  properties: {
                    status: { type: "string", const: "ok" },
                    contractVersion: { type: "string", examples: ["1.0.0"] },
                  },
                },
              },
            },
          },
        },
      },
      "401": {
        description:
          "Unsigned, signed with another secret or outside the five minutes (`code`: `unauthenticated`).",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
      "503": {
        description:
          "The mail server cannot be reached, refuses TLS where it is required, or refuses the user or password (`code`: `unavailable`).",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
    },
    security: [],
    "x-fundus-permission": "public",
    "x-fundus-protocol": "https://www.standardwebhooks.com/",
    "x-fundus-events": [],
  },
});

/** `GET /api/smtp-mail/v1/status`: Whether mails can go out. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getStatus" })],
  handler: async (event) => {
    const verified = verifyMailServiceRequest({
      secret: useSmtpMailConfig().signingSecret,
      headers: headersOf(event.req.headers),
      body: "",
    });
    if (!verified.isOk) throw toHttpError(verified.error);
    const checked = await checkMailServer(useMailTransport());
    if (!checked.isOk) throw toHttpError(checked.error);
    return new Response(JSON.stringify(MAIL_SERVICE_STATUS), {
      status: 200,
      headers: { "content-type": "application/vnd.api+json", "cache-control": "no-store" },
    });
  },
});
