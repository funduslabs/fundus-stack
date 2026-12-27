import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { listSecretFoldersHandler } from "../../../../../modules/secrets/services/listSecretFoldersHandler.ts";
import { listSecretFoldersQuerySchema } from "../../../../../modules/secrets/schemas/listSecretFoldersQuerySchema.ts";
import { secretFoldersListDocumentSchema } from "../../../../../modules/secrets/schemas/secretFoldersListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listSecretFolders",
    tags: ["secrets"],
    summary: "List folders of the secret store",
    description:
      "The folders of the whole tree on which the caller holds the right of `filter[right]`: given on the folder or on one above. The first request of an organization makes its root folder `/`, whose id every other operation starts from. Default order: by `path`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[path]",
        in: "query",
        schema: { type: "string" },
        description: "Exact paths, comma-separated: `/` for the root, `/payments/db`.",
      },
      {
        name: "filter[search]",
        in: "query",
        schema: { type: "string", minLength: 2 },
        description: "Folders whose path contains this text.",
      },
      {
        name: "filter[right]",
        in: "query",
        schema: { allOf: [{ $ref: "#/components/schemas/SecretRight" }], default: "list" },
        description: "Only those on which the caller holds this right; `list` by default.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `path`, `createdAt`.",
      },
      { name: "fields[secret-folders]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretFoldersListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#view",
  },
});

/** `GET /secret-folders`: lists the folders of the whole tree. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "listSecretFolders", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretFoldersListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listSecretFoldersQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listSecretFoldersHandler(context.value, {
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
