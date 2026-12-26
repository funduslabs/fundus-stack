import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { getSecretSourceHandler } from "../../../../../modules/secrets/services/getSecretSourceHandler.ts";
import { getSecretSourcePathSchema } from "../../../../../modules/secrets/schemas/getSecretSourcePathSchema.ts";
import { getSecretSourceQuerySchema } from "../../../../../modules/secrets/schemas/getSecretSourceQuerySchema.ts";
import { secretSourcesDocumentSchema } from "../../../../../modules/secrets/schemas/secretSourcesDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getSecretSource",
    tags: ["secrets"],
    summary: "Read a secret source",
    description: "The source is not asked here.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[secret-sources]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretSourcesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_secrets",
  },
});

/** `GET /secret-sources/{id}`: reads a secret source. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "getSecretSource", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretSourcesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getSecretSourcePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getSecretSourceQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getSecretSourceHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
