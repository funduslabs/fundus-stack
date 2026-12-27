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
import { listSecretFolderSecretsHandler } from "../../../../../../../modules/secrets/services/listSecretFolderSecretsHandler.ts";
import { listSecretFolderSecretsPathSchema } from "../../../../../../../modules/secrets/schemas/listSecretFolderSecretsPathSchema.ts";
import { listSecretFolderSecretsQuerySchema } from "../../../../../../../modules/secrets/schemas/listSecretFolderSecretsQuerySchema.ts";
import { secretsListDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listSecretFolderSecrets",
    tags: ["secrets"],
    summary: "List the secrets in a folder",
    description:
      "The secrets directly in this folder, never their values. Needs the right `list` on it. Default order: by `name`.",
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
        description: "Comma-separated, `-` for descending. Fields: `name`, `createdAt`, `updatedAt`.",
      },
      { name: "fields[secrets]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretsListDocument" } },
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

/** `GET /secret-folders/{secretFolderId}/secrets`: lists the secrets directly in a folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "listSecretFolderSecrets", security: [["productJwt"]] }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listSecretFolderSecretsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listSecretFolderSecretsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listSecretFolderSecretsHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
