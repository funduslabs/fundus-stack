import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { getWebhookSubscriptionHandler } from "../../../../../../modules/webhooks/services/getWebhookSubscriptionHandler.ts";
import { getWebhookSubscriptionPathSchema } from "../../../../../../modules/webhooks/schemas/getWebhookSubscriptionPathSchema.ts";
import { getWebhookSubscriptionQuerySchema } from "../../../../../../modules/webhooks/schemas/getWebhookSubscriptionQuerySchema.ts";
import { webhookSubscriptionsDocumentSchema } from "../../../../../../modules/webhooks/schemas/webhookSubscriptionsDocumentSchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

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
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_webhooks",
  },
});

/** `GET /webhook/subscriptions/{id}`: Get a webhook subscription. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getWebhookSubscription",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: webhookSubscriptionsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getWebhookSubscriptionPathSchema);
    const query = await readValidatedQuery(event, { schema: getWebhookSubscriptionQuerySchema });
    return getWebhookSubscriptionHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});
