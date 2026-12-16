import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import { getMeHandler, getMeQuerySchema } from "../../../../../modules/identity/index.ts";
import { usersDocumentSchema } from "../../../../../shared/schemas/usersDocumentSchema.ts";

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
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/me`: Get the calling user. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getMe",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: usersDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: getMeQuerySchema });
    return getMeHandler(readRequestContext(event), { query });
  },
});
