import { jsonApiMediaType, readValidatedQuery, toHttpError } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { listWebhookDeliveriesHandler } from "../../../../../../modules/webhooks/services/listWebhookDeliveriesHandler.ts";
import { listWebhookDeliveriesQuerySchema } from "../../../../../../modules/webhooks/schemas/listWebhookDeliveriesQuerySchema.ts";
import { webhookDeliveriesListDocumentSchema } from "../../../../../../modules/webhooks/schemas/webhookDeliveriesListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listWebhookDeliveries",
    tags: ["webhooks"],
    summary: "List deliveries of the last 30 days",
    description:
      "The delivery log of every subscription, kept for `durations.webhookRetention` (30 days by default). Needs `platform.manage_webhooks` (403). Default order: newest first.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[subscription]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[status]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[eventType]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `createdAt`.",
      },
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
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/WebhookDeliveriesListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_webhooks",
  },
});

/** `GET /webhook/deliveries`: List deliveries of the last 30 days. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listWebhookDeliveries",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: webhookDeliveriesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listWebhookDeliveriesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listWebhookDeliveriesHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
