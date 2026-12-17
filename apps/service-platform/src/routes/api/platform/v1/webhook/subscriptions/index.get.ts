import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { listWebhookSubscriptionsHandler } from "../../../../../../modules/webhooks/handlers/listWebhookSubscriptionsHandler.ts";
import { listWebhookSubscriptionsQuerySchema } from "../../../../../../modules/webhooks/schemas/listWebhookSubscriptionsQuerySchema.ts";
import { webhookSubscriptionsListDocumentSchema } from "../../../../../../modules/webhooks/schemas/webhookSubscriptionsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listWebhookSubscriptions",
    tags: ["webhooks"],
    summary: "List webhook subscriptions",
    description: "Needs `platform.manage_webhooks` (403). Default order: oldest first.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[status]",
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
      { name: "fields[webhook-subscriptions]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/WebhookSubscriptionsListDocument" },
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

/** `GET /webhook/subscriptions`: List webhook subscriptions. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listWebhookSubscriptions",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: webhookSubscriptionsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listWebhookSubscriptionsQuerySchema });
    return listWebhookSubscriptionsHandler(readRequestContext(event), { query });
  },
});
