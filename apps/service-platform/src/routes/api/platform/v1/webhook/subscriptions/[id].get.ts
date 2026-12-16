import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  getWebhookSubscriptionHandler,
  getWebhookSubscriptionPathSchema,
  getWebhookSubscriptionQuerySchema,
  webhookSubscriptionsDocumentSchema,
} from "../../../../../../modules/webhooks/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getWebhookSubscription",
    tags: ["webhooks"],
    summary: "Get a webhook subscription",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[webhook-subscriptions]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/WebhookSubscriptionsDocument" },
          },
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

/** `GET /webhook/subscriptions/{id}`: Get a webhook subscription. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getWebhookSubscription",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: webhookSubscriptionsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getWebhookSubscriptionPathSchema);
    const query = await readValidatedQuery(event, { schema: getWebhookSubscriptionQuerySchema });
    return getWebhookSubscriptionHandler(readRequestContext(event), { path, query });
  },
});
