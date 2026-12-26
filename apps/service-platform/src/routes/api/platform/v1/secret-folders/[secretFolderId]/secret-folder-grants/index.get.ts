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
import { listSecretFolderGrantsHandler } from "../../../../../../../modules/secrets/services/listSecretFolderGrantsHandler.ts";
import { listSecretFolderGrantsPathSchema } from "../../../../../../../modules/secrets/schemas/listSecretFolderGrantsPathSchema.ts";
import { listSecretFolderGrantsQuerySchema } from "../../../../../../../modules/secrets/schemas/listSecretFolderGrantsQuerySchema.ts";
import { secretFolderGrantsListDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretFolderGrantsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listSecretFolderGrants",
    tags: ["secrets"],
    summary: "List who has which right on a folder",
    description:
      "The rights given on this folder and on the folders above, which it inherits; `path` says where each was given. Needs the right `manage` on the folder. Those who hold `platform.manage_secrets` have every right but `reveal` without a grant. Default order: oldest first.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "secretFolderId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[isInherited]",
        in: "query",
        schema: { type: "boolean" },
        description: "`false`: only rights given on this folder; `true`: only those given above.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `createdAt`.",
      },
      { name: "fields[secret-folder-grants]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/SecretFolderGrantsListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#manage",
  },
});

/** `GET /secret-folders/{secretFolderId}/secret-folder-grants`: lists the rights that reach a folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "listSecretFolderGrants", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretFolderGrantsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listSecretFolderGrantsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listSecretFolderGrantsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listSecretFolderGrantsHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
