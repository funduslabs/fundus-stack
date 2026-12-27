import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { getNotificationHandler } from "../../../../../../modules/notifications/services/getNotificationHandler.ts";
import { getNotificationQuerySchema } from "../../../../../../modules/notifications/schemas/getNotificationQuerySchema.ts";
import { notificationPathSchema } from "../../../../../../modules/notifications/schemas/notificationPathSchema.ts";
import { notificationsDocumentSchema } from "../../../../../../modules/notifications/schemas/notificationsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getNotification",
    tags: ["notifications"],
    summary: "Get one of your notifications",
    description:
      "One notification of the signed-in user, in the user's language, with the `ETag` a change of it needs. Another user's is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[notifications]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/NotificationsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/notifications/{id}`: Get one of your notifications. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getNotification",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: notificationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, notificationPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getNotificationQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getNotificationHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
