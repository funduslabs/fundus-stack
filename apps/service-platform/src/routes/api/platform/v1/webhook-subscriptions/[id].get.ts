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
import { getWebhookSubscriptionHandler } from "../../../../../modules/webhooks/services/getWebhookSubscriptionHandler.ts";
import { getWebhookSubscriptionPathSchema } from "../../../../../modules/webhooks/schemas/getWebhookSubscriptionPathSchema.ts";
import { getWebhookSubscriptionQuerySchema } from "../../../../../modules/webhooks/schemas/getWebhookSubscriptionQuerySchema.ts";
import { webhookSubscriptionsDocumentSchema } from "../../../../../modules/webhooks/schemas/webhookSubscriptionsDocumentSchema.ts";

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

/** `GET /webhook-subscriptions/{id}`: Get a webhook subscription. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getWebhookSubscription",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: webhookSubscriptionsDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getWebhookSubscriptionPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getWebhookSubscriptionQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getWebhookSubscriptionHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
