import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  apiTokensCreateDocumentSchema,
  createServiceAccountTokenHandler,
  createServiceAccountTokenHeadersSchema,
  createServiceAccountTokenPathSchema,
  createServiceAccountTokenResponse201Schema,
} from "../../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createServiceAccountToken",
    tags: ["service-accounts"],
    summary: "Create a token for a service account",
    description:
      "The secret is in `meta.secret` of this response only. A missing account, or one the caller may not manage, is 404. Token names are unique among the account's tokens that are not revoked (409 `name_taken`); `expiresAt` must be in the future and, where the installation sets `platform.tokens.maxLifetime`, within it (422); without `expiresAt` such a token expires after the maximum.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ApiTokensCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/ApiTokensDocument" },
                {
                  type: "object",
                  required: ["meta"],
                  properties: { meta: { $ref: "#/components/schemas/SecretMeta" } },
                },
              ],
            },
          },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_service_accounts",
    "x-fundus-events": ["platform.token.created"],
  },
});

/** `POST /organization/service-accounts/{id}/tokens`: Create a token for a service account. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createServiceAccountToken",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": {
        contentType: jsonApiMediaType,
        schema: createServiceAccountTokenResponse201Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, createServiceAccountTokenPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, createServiceAccountTokenHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: apiTokensCreateDocumentSchema,
    });
    return createServiceAccountTokenHandler(readRequestContext(event), { path, headers, body });
  },
});
