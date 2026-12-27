import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { listSecretFolderSubfoldersHandler } from "../../../../../../../modules/secrets/services/listSecretFolderSubfoldersHandler.ts";
import { listSecretFolderSubfoldersPathSchema } from "../../../../../../../modules/secrets/schemas/listSecretFolderSubfoldersPathSchema.ts";
import { listSecretFolderSubfoldersQuerySchema } from "../../../../../../../modules/secrets/schemas/listSecretFolderSubfoldersQuerySchema.ts";
import { secretFoldersListDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretFoldersListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listSecretFolderSubfolders",
    tags: ["secrets"],
    summary: "List the folders in a folder",
    description: "The folders directly in this one. Needs the right `list` on it. Default order: by `path`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "secretFolderId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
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
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#view",
  },
});

/** `GET /secret-folders/{secretFolderId}/secret-folders`: lists the folders directly in a folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "listSecretFolderSubfolders", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretFoldersListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listSecretFolderSubfoldersPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listSecretFolderSubfoldersQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listSecretFolderSubfoldersHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
