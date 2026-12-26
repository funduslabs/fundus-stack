import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { createServiceAccountCredentialHandler } from "../../../../../../../../modules/identity/services/createServiceAccountCredentialHandler.ts";
import { createServiceAccountCredentialHeadersSchema } from "../../../../../../../../modules/identity/schemas/createServiceAccountCredentialHeadersSchema.ts";
import { createServiceAccountCredentialPathSchema } from "../../../../../../../../modules/identity/schemas/createServiceAccountCredentialPathSchema.ts";
import { createServiceAccountCredentialResponse201Schema } from "../../../../../../../../modules/identity/schemas/createServiceAccountCredentialResponse201Schema.ts";
import { serviceAccountCredentialsCreateDocumentSchema } from "../../../../../../../../modules/identity/schemas/serviceAccountCredentialsCreateDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createServiceAccountCredential",
    tags: ["service-accounts"],
    summary: "Create a client secret or register a public key for a service account",
    description:
      "A service account is an OAuth client whose `client_id` is its id. A `secret` signs in with `client_secret_basic`, a `key` (its `publicKey`, an RSA or EC key) with a signed assertion (`private_key_jwt`) at `POST /auth/oauth/token` with the grant `client_credentials`. The secret is in `meta.credential` of this response only. At most two credentials of an account are open at a time, so that they can be rotated (409 `credential_limit_reached`); names are unique among the account's credentials that are not revoked (409 `name_taken`). Needs `platform.manage_service_accounts` (403); an unknown account is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "serviceAccountId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/IdempotencyKey" },
    ],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/ServiceAccountCredentialsCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/ServiceAccountCredentialsDocument" },
                {
                  type: "object",
                  required: ["meta"],
                  properties: {
                    meta: {
                      type: "object",
                      properties: {
                        credential: {
                          type: "string",
                          description: "Shown exactly once; only for a `secret`.",
                        },
                      },
                    },
                  },
                },
              ],
            },
          },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_service_accounts",
    "x-fundus-events": ["platform.service_account_credential.created"],
  },
});

/** `POST /organization/service-accounts/{serviceAccountId}/service-account-credentials`: Create a client secret or register a public key. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createServiceAccountCredential",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: createServiceAccountCredentialResponse201Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, createServiceAccountCredentialPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createServiceAccountCredentialHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: serviceAccountCredentialsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createServiceAccountCredentialHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
