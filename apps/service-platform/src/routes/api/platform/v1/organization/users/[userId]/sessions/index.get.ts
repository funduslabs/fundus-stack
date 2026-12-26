import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { listUserSessionsHandler } from "../../../../../../../../modules/identity/services/listUserSessionsHandler.ts";
import { listUserSessionsPathSchema } from "../../../../../../../../modules/identity/schemas/listUserSessionsPathSchema.ts";
import { listUserSessionsQuerySchema } from "../../../../../../../../modules/identity/schemas/listUserSessionsQuerySchema.ts";
import { sessionsListDocumentSchema } from "../../../../../../../../modules/identity/schemas/sessionsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUserSessions",
    tags: ["users"],
    summary: "List a user's active sessions",
    description:
      "Browser sessions that have not expired or been revoked, with device and last activity. Users list their own with their own id (`isCurrent: true` marks the caller's); admins list anyone's. Tokens and authorised applications are separate (`tokens`, `applications`). Anyone else is 403, an unknown user 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "userId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `createdAt`, `lastActiveAt`.",
      },
      { name: "fields[sessions]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SessionsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "user#view_credentials",
  },
});

/** `GET /organization/users/{userId}/sessions`: List a user's active sessions. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUserSessions",
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: sessionsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, listUserSessionsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listUserSessionsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listUserSessionsHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
