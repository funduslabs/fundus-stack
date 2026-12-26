import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { updateWebhookSubscriptionHandler } from "../../../../../modules/webhooks/services/updateWebhookSubscriptionHandler.ts";
import { updateWebhookSubscriptionHeadersSchema } from "../../../../../modules/webhooks/schemas/updateWebhookSubscriptionHeadersSchema.ts";
import { updateWebhookSubscriptionPathSchema } from "../../../../../modules/webhooks/schemas/updateWebhookSubscriptionPathSchema.ts";
import { webhookSubscriptionsDocumentSchema } from "../../../../../modules/webhooks/schemas/webhookSubscriptionsDocumentSchema.ts";
import { webhookSubscriptionsUpdateDocumentSchema } from "../../../../../modules/webhooks/schemas/webhookSubscriptionsUpdateDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateWebhookSubscription",
    tags: ["webhooks"],
    summary: "Update, disable or enable a subscription",
    description:
      "Needs `platform.manage_webhooks` (403). `url` and `eventTypes` follow the rules of creating a subscription (422). Setting `status` to `disabled` gives `disabledReason: manual` and emits `platform.webhook_subscription.disabled`; setting it to `active` clears the reason and the failure count. A subscription also disables itself after `platform.webhooks.disableAfterFailures` failed attempts in a row (`consecutive_failures`). In a demo it is 403 `feature_off_in_demo`.",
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
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_webhooks",
    "x-fundus-events": ["platform.webhook_subscription.updated", "platform.webhook_subscription.disabled"],
  },
});

/** `PATCH /webhook-subscriptions/{id}`: Update, disable or enable a subscription. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateWebhookSubscription",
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
    const path = await readValidatedPath(event, updateWebhookSubscriptionPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateWebhookSubscriptionHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: webhookSubscriptionsUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await updateWebhookSubscriptionHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
