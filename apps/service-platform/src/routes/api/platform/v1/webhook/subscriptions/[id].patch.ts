import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  updateWebhookSubscriptionHandler,
  updateWebhookSubscriptionHeadersSchema,
  updateWebhookSubscriptionPathSchema,
  webhookSubscriptionsDocumentSchema,
  webhookSubscriptionsUpdateDocumentSchema,
} from "../../../../../../modules/webhooks/index.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateWebhookSubscription",
    tags: ["webhooks"],
    summary: "Update, disable or enable a subscription",
    description:
      "Without `platform.manage_webhooks` the answer is 404. `url` and `eventTypes` follow the rules of creating a subscription (422). Setting `status` to `disabled` gives `disabledReason: manual` and emits `platform.webhook_subscription.disabled`; setting it to `active` clears the reason and the failure count. A subscription also disables itself after `platform.webhooks.disableAfterFailures` failed attempts in a row (`consecutive_failures`).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/WebhookSubscriptionsUpdateDocument" },
        },
      },
    },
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
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_webhooks",
    "x-fundus-events": ["platform.webhook_subscription.updated", "platform.webhook_subscription.disabled"],
  },
});

/** `PATCH /webhook/subscriptions/{id}`: Update, disable or enable a subscription. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateWebhookSubscription",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: webhookSubscriptionsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateWebhookSubscriptionPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateWebhookSubscriptionHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: webhookSubscriptionsUpdateDocumentSchema,
    });
    return updateWebhookSubscriptionHandler(readRequestContext(event), { path, headers, body });
  },
});
