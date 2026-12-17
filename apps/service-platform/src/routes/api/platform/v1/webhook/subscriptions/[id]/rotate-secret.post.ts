import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
} from "../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../http/middlewares/idempotency.ts";
import { operationMiddleware } from "../../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import { rotateWebhookSecretHandler } from "../../../../../../../modules/webhooks/handlers/rotateWebhookSecretHandler.ts";
import { rotateWebhookSecretHeadersSchema } from "../../../../../../../modules/webhooks/schemas/rotateWebhookSecretHeadersSchema.ts";
import { rotateWebhookSecretPathSchema } from "../../../../../../../modules/webhooks/schemas/rotateWebhookSecretPathSchema.ts";
import { rotateWebhookSecretResponse200Schema } from "../../../../../../../modules/webhooks/schemas/rotateWebhookSecretResponse200Schema.ts";
import { emptyQuerySchema } from "../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "rotateWebhookSecret",
    tags: ["webhooks"],
    summary: "Rotate the signing secret",
    description:
      "The old secret keeps signing alongside the new one for `durations.webhookSecretOverlap` (24 hours by default; multiple signatures, Standard Webhooks); a secret replaced earlier stops at once. Needs `platform.manage_webhooks` (403).",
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
                  properties: { meta: { $ref: "#/components/schemas/SecretMeta" } },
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

/** `POST /webhook/subscriptions/{id}/rotate-secret`: Rotate the signing secret. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "rotateWebhookSecret",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "200": {
        contentType: jsonApiMediaType,
        schema: rotateWebhookSecretResponse200Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, rotateWebhookSecretPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, rotateWebhookSecretHeadersSchema);
    return rotateWebhookSecretHandler(readRequestContext(event), { path, headers });
  },
});
