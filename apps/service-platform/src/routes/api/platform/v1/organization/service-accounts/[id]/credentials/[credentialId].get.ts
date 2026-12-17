import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  serviceAccountCredentialsDocumentSchema,
  getServiceAccountCredentialHandler,
  getServiceAccountCredentialPathSchema,
  getServiceAccountCredentialQuerySchema,
} from "../../../../../../../../modules/identity/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getServiceAccountCredential",
    tags: ["service-accounts"],
    summary: "Get a service account's client secret or public key",
    description:
      "Needs `platform.manage_service_accounts` (403). An unknown account, and a credential of another account or one revoked, are 404. The secret is never returned.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "credentialId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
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

/** `GET /organization/service-accounts/{id}/credentials/{credentialId}`: Get a service account's client secret or public key. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getServiceAccountCredential",
      servers: ["tenantHost"],
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: jsonApiMediaType,
        schema: serviceAccountCredentialsDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getServiceAccountCredentialPathSchema);
    const query = await readValidatedQuery(event, { schema: getServiceAccountCredentialQuerySchema });
    return getServiceAccountCredentialHandler(readRequestContext(event), { path, query });
  },
});
