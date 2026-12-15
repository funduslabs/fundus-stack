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
  createUserTokenHandler,
  createUserTokenHeadersSchema,
  createUserTokenPathSchema,
  createUserTokenResponse201Schema,
  personalAccessTokensCreateDocumentSchema,
} from "../../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createUserToken",
    tags: ["users"],
    summary: "Create a personal access token for yourself",
    description:
      "Only for yourself: `{id}` must be the caller, so no one can mint a token that acts as someone else; another id, or a caller without `platform.create_personal_access_token`, is 404. The token carries no rights of its own; it identifies the user. The secret is in `meta.secret` of this response only. Names are unique among your tokens that are not revoked (409 `name_taken`); `expiresAt` must be in the future and, where the installation sets `platform.tokens.maxLifetime`, within it (422); without `expiresAt` such a token expires after the maximum. To replace a token, create a new one and revoke the old.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/PersonalAccessTokensCreateDocument" },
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
                { $ref: "#/components/schemas/PersonalAccessTokensDocument" },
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
    "x-fundus-permission": "user#create_personal_access_token",
    "x-fundus-events": ["platform.token.created"],
  },
});

/** `POST /organization/users/{id}/tokens`: Create a personal access token for yourself. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createUserToken",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: createUserTokenResponse201Schema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, createUserTokenPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, createUserTokenHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: personalAccessTokensCreateDocumentSchema,
    });
    return createUserTokenHandler(readRequestContext(event), { path, headers, body });
  },
});
