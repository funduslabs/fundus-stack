import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
} from "../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import {
  redeliverWebhookHandler,
  redeliverWebhookHeadersSchema,
  redeliverWebhookPathSchema,
  webhookDeliveriesDocumentSchema,
} from "../../../../../../../modules/webhooks/index.ts";
import { emptyQuerySchema } from "../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "redeliverWebhook",
    tags: ["webhooks"],
    summary: "Deliver the event again",
    description:
      "Creates a new delivery of the same event, with the same `webhook-id`, and `redeliveryOf` pointing at this one. A disabled subscription is a 409 `subscription_disabled`. Without `platform.manage_webhooks` the answer is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/WebhookDeliveriesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "platform.manage_webhooks",
  },
});

/** `POST /webhook/deliveries/{id}/redeliver`: Deliver the event again. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "redeliverWebhook",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: webhookDeliveriesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, redeliverWebhookPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, redeliverWebhookHeadersSchema);
    return redeliverWebhookHandler(readRequestContext(event), { path, headers });
  },
});
