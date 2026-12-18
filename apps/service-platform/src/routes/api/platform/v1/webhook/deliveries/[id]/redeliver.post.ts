import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server";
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
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, redeliverWebhookHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await redeliverWebhookHandler(context.value, { path: path.value, headers: headers.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
