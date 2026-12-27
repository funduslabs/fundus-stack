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
import { getSecretFolderGrantHandler } from "../../../../../../../modules/secrets/services/getSecretFolderGrantHandler.ts";
import { getSecretFolderGrantPathSchema } from "../../../../../../../modules/secrets/schemas/getSecretFolderGrantPathSchema.ts";
import { getSecretFolderGrantQuerySchema } from "../../../../../../../modules/secrets/schemas/getSecretFolderGrantQuerySchema.ts";
import { secretFolderGrantsDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretFolderGrantsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getSecretFolderGrant",
    tags: ["secrets"],
    summary: "Read a right given on a folder",
    description: "Needs the right `manage` on the folder. A right given on a folder above is 404 here.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "secretFolderId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/Id" },
      { name: "fields[secret-folder-grants]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretFolderGrantsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#manage",
  },
});

/** `GET /secret-folders/{secretFolderId}/secret-folder-grants/{id}`: reads a right given on a folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "getSecretFolderGrant", security: [["productJwt"]] }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: secretFolderGrantsDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getSecretFolderGrantPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getSecretFolderGrantQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getSecretFolderGrantHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
