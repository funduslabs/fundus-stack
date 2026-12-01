import { jsonApiMediaType, readValidatedPath, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  apiTokensListDocumentSchema,
  listServiceAccountTokensHandler,
  listServiceAccountTokensPathSchema,
  listServiceAccountTokensQuerySchema,
} from "../../../../../../../../modules/identity/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listServiceAccountTokens",
    tags: ["service-accounts"],
    summary: "List a service account's tokens",
    description:
      "Needs `platform.manage_service_accounts`; otherwise, and for an unknown account, the list is empty. Revoked tokens are left out; secrets are never listed.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `createdAt`, `lastUsedAt`.",
      },
      { name: "fields[api-tokens]", in: "query", schema: { type: "string" } },
      { $ref: "#/components/parameters/Id" },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ApiTokensListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_service_accounts",
  },
});

/** `GET /organization/service-accounts/{id}/tokens`: List a service account's tokens. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listServiceAccountTokens",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: apiTokensListDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listServiceAccountTokensPathSchema);
    const query = await readValidatedQuery(event, { schema: listServiceAccountTokensQuerySchema });
    return listServiceAccountTokensHandler(readRequestContext(event), { path, query });
  },
});
