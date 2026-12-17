import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { notificationPathSchema } from "../../../../../../modules/notifications/schemas/notificationPathSchema.ts";
import { notificationsDocumentSchema } from "../../../../../../modules/notifications/schemas/notificationsDocumentSchema.ts";
import { notificationsUpdateDocumentSchema } from "../../../../../../modules/notifications/schemas/notificationsUpdateDocumentSchema.ts";
import { updateNotificationHandler } from "../../../../../../modules/notifications/handlers/updateNotificationHandler.ts";
import { updateNotificationHeadersSchema } from "../../../../../../modules/notifications/schemas/updateNotificationHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateNotification",
    tags: ["notifications"],
    summary: "Mark one of your notifications as read or unread",
    description:
      "Sets `read`, the only attribute that changes. The notification is the signed-in user's: another user's is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/NotificationsUpdateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/NotificationsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": [],
  },
});

/** `PATCH /auth/notifications/{id}`: Mark one of your notifications as read or unread. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateNotification",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: notificationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, notificationPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateNotificationHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: notificationsUpdateDocumentSchema,
    });
    return updateNotificationHandler(readRequestContext(event), { path, headers, body });
  },
});
