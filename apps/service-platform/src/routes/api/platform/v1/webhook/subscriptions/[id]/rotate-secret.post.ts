import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { rotateWebhookSecretHandler } from "../../../../../../../modules/webhooks/services/rotateWebhookSecretHandler.ts";
import { rotateWebhookSecretHeadersSchema } from "../../../../../../../modules/webhooks/schemas/rotateWebhookSecretHeadersSchema.ts";
import { rotateWebhookSecretPathSchema } from "../../../../../../../modules/webhooks/schemas/rotateWebhookSecretPathSchema.ts";
import { rotateWebhookSecretResponse200Schema } from "../../../../../../../modules/webhooks/schemas/rotateWebhookSecretResponse200Schema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../../services/orThrowHttpError.ts";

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
    return rotateWebhookSecretHandler(orThrowHttpError(readRequestContext(event)), { path, headers });
  },
});
