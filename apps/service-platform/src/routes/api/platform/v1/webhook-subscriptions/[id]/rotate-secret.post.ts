import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { rotateSecretWebhookSubscriptionHandler } from "../../../../../../modules/webhooks/services/rotateSecretWebhookSubscriptionHandler.ts";
import { rotateSecretWebhookSubscriptionHeadersSchema } from "../../../../../../modules/webhooks/schemas/rotateSecretWebhookSubscriptionHeadersSchema.ts";
import { rotateSecretWebhookSubscriptionPathSchema } from "../../../../../../modules/webhooks/schemas/rotateSecretWebhookSubscriptionPathSchema.ts";
import { rotateSecretWebhookSubscriptionResponse200Schema } from "../../../../../../modules/webhooks/schemas/rotateSecretWebhookSubscriptionResponse200Schema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "rotateSecretWebhookSubscription",
    tags: ["webhooks"],
    summary: "Rotate the signing secret",
    description:
      "The old secret keeps signing alongside the new one for `durations.webhookSecretOverlap` (24 hours by default; multiple signatures, Standard Webhooks); a secret replaced earlier stops at once. Needs `platform.manage_webhooks` (403). In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/WebhookSubscriptionsDocument" },
                {
                  type: "object",
                  required: ["meta"],
                  properties: { meta: { $ref: "#/components/schemas/CredentialMeta" } },
                },
              ],
            },
          },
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
    "x-fundus-permission": "platform.manage_webhooks",
    "x-fundus-events": ["platform.webhook_subscription.secret_rotated"],
  },
});

/** `POST /webhook-subscriptions/{id}/rotate-secret`: Rotate the signing secret. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "rotateSecretWebhookSubscription",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: rotateSecretWebhookSubscriptionResponse200Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, rotateSecretWebhookSubscriptionPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, rotateSecretWebhookSubscriptionHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await rotateSecretWebhookSubscriptionHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
