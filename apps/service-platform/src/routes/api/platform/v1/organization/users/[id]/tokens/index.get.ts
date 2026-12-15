import { jsonApiMediaType, readValidatedPath, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  listUserTokensHandler,
  listUserTokensPathSchema,
  listUserTokensQuerySchema,
  personalAccessTokensListDocumentSchema,
} from "../../../../../../../../modules/identity/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUserTokens",
    tags: ["users"],
    summary: "List a user's personal access tokens",
    description:
      "The user's own tokens; to list yours, pass your own id. Admins with `platform.manage_users` see them to revoke tokens of others; for anyone else the list is empty. Revoked tokens are left out; secrets are never listed.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `createdAt`, `lastUsedAt`.",
      },
      { name: "fields[personal-access-tokens]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/PersonalAccessTokensListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "user#view_credentials",
  },
});

/** `GET /organization/users/{id}/tokens`: List a user's personal access tokens. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUserTokens",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: personalAccessTokensListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listUserTokensPathSchema);
    const query = await readValidatedQuery(event, { schema: listUserTokensQuerySchema });
    return listUserTokensHandler(readRequestContext(event), { path, query });
  },
});
