import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { listNotificationsHandler } from "../../../../../../modules/notifications/services/listNotificationsHandler.ts";
import { listNotificationsQuerySchema } from "../../../../../../modules/notifications/schemas/listNotificationsQuerySchema.ts";
import { notificationsListDocumentSchema } from "../../../../../../modules/notifications/schemas/notificationsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listNotifications",
    tags: ["notifications"],
    summary: "List your notifications",
    description:
      "The signed-in user's in-app notifications, derived from the events whose type a product's manifest declares, with `title` and `body` in the user's language (else the organization's default). Kept for `durations.notificationRetention`. Default order: newest first. No operation creates one.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[isRead]",
        in: "query",
        schema: { type: "string", enum: ["true", "false"] },
        description: "Only read or only unread ones.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `createdAt`.",
      },
      { name: "fields[notifications]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/NotificationsListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/notifications`: List your notifications. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listNotifications",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: notificationsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listNotificationsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listNotificationsHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
