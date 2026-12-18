import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { redeliverWebhookHandler } from "../../../../../../../modules/webhooks/services/redeliverWebhookHandler.ts";
import { redeliverWebhookHeadersSchema } from "../../../../../../../modules/webhooks/schemas/redeliverWebhookHeadersSchema.ts";
import { redeliverWebhookPathSchema } from "../../../../../../../modules/webhooks/schemas/redeliverWebhookPathSchema.ts";
import { webhookDeliveriesDocumentSchema } from "../../../../../../../modules/webhooks/schemas/webhookDeliveriesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "redeliverWebhook",
    tags: ["webhooks"],
    summary: "Deliver the event again",
    description:
      "Creates a new delivery of the same event, with the same `webhook-id`, and `redeliveryOf` pointing at this one. A disabled subscription is a 409 `subscription_disabled`. Needs `platform.manage_webhooks` (403).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/WebhookDeliveriesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "platform.manage_webhooks",
  },
});

/** `POST /webhook/deliveries/{id}/redeliver`: Deliver the event again. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "redeliverWebhook",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: webhookDeliveriesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, redeliverWebhookPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, redeliverWebhookHeadersSchema);
    return redeliverWebhookHandler(orThrowHttpError(readRequestContext(event)), { path, headers });
  },
});
