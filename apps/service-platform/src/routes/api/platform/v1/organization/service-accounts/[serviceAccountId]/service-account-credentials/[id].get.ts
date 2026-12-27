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
import { serviceAccountCredentialsDocumentSchema } from "../../../../../../../../modules/identity/schemas/serviceAccountCredentialsDocumentSchema.ts";
import { getServiceAccountCredentialHandler } from "../../../../../../../../modules/identity/services/getServiceAccountCredentialHandler.ts";
import { getServiceAccountCredentialPathSchema } from "../../../../../../../../modules/identity/schemas/getServiceAccountCredentialPathSchema.ts";
import { getServiceAccountCredentialQuerySchema } from "../../../../../../../../modules/identity/schemas/getServiceAccountCredentialQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getServiceAccountCredential",
    tags: ["service-accounts"],
    summary: "Get a service account's client secret or public key",
    description:
      "Needs `platform.manage_service_accounts` (403). An unknown account, and a credential of another account or one revoked, are 404. The secret is never returned.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "serviceAccountId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/Id" },
      { name: "fields[service-account-credentials]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/ServiceAccountCredentialsDocument" },
          },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_service_accounts",
  },
});

/** `GET /organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}`: Get a service account's client secret or public key. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getServiceAccountCredential",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: serviceAccountCredentialsDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getServiceAccountCredentialPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getServiceAccountCredentialQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getServiceAccountCredentialHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
