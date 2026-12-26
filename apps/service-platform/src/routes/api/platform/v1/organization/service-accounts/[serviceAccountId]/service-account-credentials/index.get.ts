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
import { listServiceAccountCredentialsHandler } from "../../../../../../../../modules/identity/services/listServiceAccountCredentialsHandler.ts";
import { listServiceAccountCredentialsPathSchema } from "../../../../../../../../modules/identity/schemas/listServiceAccountCredentialsPathSchema.ts";
import { listServiceAccountCredentialsQuerySchema } from "../../../../../../../../modules/identity/schemas/listServiceAccountCredentialsQuerySchema.ts";
import { serviceAccountCredentialsListDocumentSchema } from "../../../../../../../../modules/identity/schemas/serviceAccountCredentialsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listServiceAccountCredentials",
    tags: ["service-accounts"],
    summary: "List a service account's client secrets and public keys",
    description:
      "Needs `platform.manage_service_accounts` (403); an unknown account is 404. Revoked credentials are left out; secrets are never listed.",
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
      { name: "fields[service-account-credentials]", in: "query", schema: { type: "string" } },
      { name: "serviceAccountId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/ServiceAccountCredentialsListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_service_accounts",
  },
});

/** `GET /organization/service-accounts/{serviceAccountId}/service-account-credentials`: List a service account's client secrets and public keys. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listServiceAccountCredentials",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: serviceAccountCredentialsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, listServiceAccountCredentialsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listServiceAccountCredentialsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listServiceAccountCredentialsHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
