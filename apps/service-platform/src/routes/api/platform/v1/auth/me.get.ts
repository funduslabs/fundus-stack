import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { usersDocumentSchema } from "../../../../../schemas/usersDocumentSchema.ts";
import { getMeHandler } from "../../../../../modules/directory/services/getMeHandler.ts";
import { getMeQuerySchema } from "../../../../../modules/directory/schemas/getMeQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getMe",
    tags: ["auth"],
    summary: "Get the calling user",
    description:
      "The user behind the credential. Its id is the `{id}` for your own tokens, applications and authenticator apps under `/organization/users/{id}`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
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
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/me`: Get the calling user. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getMe",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: usersDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: getMeQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getMeHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
