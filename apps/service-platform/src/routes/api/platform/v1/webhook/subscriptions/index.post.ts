import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { createWebhookSubscriptionHandler } from "../../../../../../modules/webhooks/services/createWebhookSubscriptionHandler.ts";
import { createWebhookSubscriptionHeadersSchema } from "../../../../../../modules/webhooks/schemas/createWebhookSubscriptionHeadersSchema.ts";
import { createWebhookSubscriptionResponse201Schema } from "../../../../../../modules/webhooks/schemas/createWebhookSubscriptionResponse201Schema.ts";
import { webhookSubscriptionsCreateDocumentSchema } from "../../../../../../modules/webhooks/schemas/webhookSubscriptionsCreateDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createWebhookSubscription",
    tags: ["webhooks"],
    summary: "Subscribe an endpoint to events",
    description:
      "Deliveries follow Standard Webhooks, signed with the returned secret, and are retried with exponential backoff until `platform.webhooks.maxAttempts`. Needs `platform.manage_webhooks` (403). `url` must be `https` (also `http` when `platform.webhooks.allowHttp` is on) and must not name a private, loopback or link-local address unless `platform.webhooks.allowedPrivateAddresses` lists it. With `platform.wayOut` deliveries leave through the gateway instead: private addresses are accepted unless `gateway.wayOut` blocks them, and loopback, link-local and metadata addresses never are. Host names are checked again when a delivery connects. Each of `eventTypes` is an event type (`platform.user.deactivated`), a namespace with `.*` (`platform.user.*`) or `*` (422 with `source.pointer`); one in the namespace of a product (`notes.*`) needs the product to be enabled for the organization (422). Events of a product are delivered only while it is enabled, also to `*`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/WebhookSubscriptionsCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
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
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_webhooks",
    "x-fundus-events": ["platform.webhook_subscription.created"],
  },
});

/** `POST /webhook/subscriptions`: Subscribe an endpoint to events. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createWebhookSubscription",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": {
        contentType: jsonApiMediaType,
        schema: createWebhookSubscriptionResponse201Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createWebhookSubscriptionHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: webhookSubscriptionsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await createWebhookSubscriptionHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
