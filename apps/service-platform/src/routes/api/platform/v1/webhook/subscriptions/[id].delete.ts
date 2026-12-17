import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
} from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { deleteWebhookSubscriptionHandler } from "../../../../../../modules/webhooks/handlers/deleteWebhookSubscriptionHandler.ts";
import { deleteWebhookSubscriptionHeadersSchema } from "../../../../../../modules/webhooks/schemas/deleteWebhookSubscriptionHeadersSchema.ts";
import { deleteWebhookSubscriptionPathSchema } from "../../../../../../modules/webhooks/schemas/deleteWebhookSubscriptionPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteWebhookSubscription",
    tags: ["webhooks"],
    summary: "Delete a webhook subscription",
    description: "Deletes the subscription with its delivery log. Needs `platform.manage_webhooks` (403).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_webhooks",
    "x-fundus-events": ["platform.webhook_subscription.deleted"],
  },
});

/** `DELETE /webhook/subscriptions/{id}`: Delete a webhook subscription. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteWebhookSubscription",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteWebhookSubscriptionPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, deleteWebhookSubscriptionHeadersSchema);
    return deleteWebhookSubscriptionHandler(readRequestContext(event), { path, headers });
  },
});
