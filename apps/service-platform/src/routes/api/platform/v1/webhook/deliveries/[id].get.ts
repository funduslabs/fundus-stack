import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  getWebhookDeliveryHandler,
  getWebhookDeliveryPathSchema,
  getWebhookDeliveryQuerySchema,
  webhookDeliveriesDocumentSchema,
} from "../../../../../../modules/webhooks/index.ts";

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
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_webhooks",
  },
});

/** `GET /webhook/deliveries/{id}`: Get a delivery. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getWebhookDelivery",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: webhookDeliveriesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getWebhookDeliveryPathSchema);
    const query = await readValidatedQuery(event, { schema: getWebhookDeliveryQuerySchema });
    return getWebhookDeliveryHandler(readRequestContext(event), { path, query });
  },
});
