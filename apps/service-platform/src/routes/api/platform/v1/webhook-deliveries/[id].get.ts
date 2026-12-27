import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { getWebhookDeliveryHandler } from "../../../../../modules/webhooks/services/getWebhookDeliveryHandler.ts";
import { getWebhookDeliveryPathSchema } from "../../../../../modules/webhooks/schemas/getWebhookDeliveryPathSchema.ts";
import { getWebhookDeliveryQuerySchema } from "../../../../../modules/webhooks/schemas/getWebhookDeliveryQuerySchema.ts";
import { webhookDeliveriesDocumentSchema } from "../../../../../modules/webhooks/schemas/webhookDeliveriesDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getWebhookDelivery",
    tags: ["webhooks"],
    summary: "Get a delivery",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      {
        name: "include",
        in: "query",
        schema: { type: "string" },
        description: "Relationships: `subscription`.",
      },
      { name: "fields[webhook-deliveries]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/WebhookDeliveriesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_webhooks",
  },
});

/** `GET /webhook-deliveries/{id}`: Get a delivery. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getWebhookDelivery",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: webhookDeliveriesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getWebhookDeliveryPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getWebhookDeliveryQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getWebhookDeliveryHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
