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
import { getUserHandler } from "../../../../../../modules/directory/services/getUserHandler.ts";
import { getUserPathSchema } from "../../../../../../modules/directory/schemas/getUserPathSchema.ts";
import { getUserQuerySchema } from "../../../../../../modules/directory/schemas/getUserQuerySchema.ts";
import { usersDocumentSchema } from "../../../../../../schemas/usersDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getUser",
    tags: ["users"],
    summary: "Get a user",
    description:
      "To get yourself, use `GET /auth/me`, or this operation with your own id. Another user needs `platform.view_directory` (403).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      {
        name: "include",
        in: "query",
        schema: { type: "string" },
        description: "Relationships: `teams`, `roles`, `permissions`, `effectivePermissions`.",
      },
      { name: "fields[users]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/UsersDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "user#view",
  },
});

/** `GET /organization/users/{id}`: Get a user. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getUser",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: usersDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getUserPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getUserQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getUserHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
