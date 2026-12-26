import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { listSecretSourcesHandler } from "../../../../../modules/secrets/services/listSecretSourcesHandler.ts";
import { listSecretSourcesQuerySchema } from "../../../../../modules/secrets/schemas/listSecretSourcesQuerySchema.ts";
import { secretSourcesListDocumentSchema } from "../../../../../modules/secrets/schemas/secretSourcesListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listSecretSources",
    tags: ["secrets"],
    summary: "List the secret sources",
    description:
      "The systems from which the organization reads secrets on demand. The sources are not asked here; test one for its state. Default order: by `name`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[search]",
        in: "query",
        schema: { type: "string", minLength: 2 },
        description: "Sources whose name contains this text.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `name`, `createdAt`.",
      },
      { name: "fields[secret-sources]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretSourcesListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_secrets",
  },
});

/** `GET /secret-sources`: lists the secret sources. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "listSecretSources", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretSourcesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listSecretSourcesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listSecretSourcesHandler(context.value, {
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
