import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { createSecretFolderHandler } from "../../../../../../../modules/secrets/services/createSecretFolderHandler.ts";
import { createSecretFolderPathSchema } from "../../../../../../../modules/secrets/schemas/createSecretFolderPathSchema.ts";
import { createSecretFolderHeadersSchema } from "../../../../../../../modules/secrets/schemas/createSecretFolderHeadersSchema.ts";
import { secretFoldersCreateDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretFoldersCreateDocumentSchema.ts";
import { secretFoldersDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretFoldersDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createSecretFolder",
    tags: ["secrets"],
    summary: "Create a folder in a folder",
    description:
      "Needs the right `manage` on the folder above, from which the new folder inherits every right. With the relationship `source`, a secret source backs the folder and everything below it, from `sourcePath` of the source on; that needs `platform.manage_secrets` as well, and an unknown source is 422. Name, place and source never change, because references name the path. A folder that a source backs is read-only here: 409 `secret_folder_read_only`. A name the folder already has is 409 `name_taken`; more folders and secrets than `platform.secrets.maxEntriesPerTenant` are 409 `secret_limit_reached`; a path of more than 20 folders or 512 characters is 422.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "secretFolderId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/IdempotencyKey" },
    ],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretFoldersCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretFoldersDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#manage",
    "x-fundus-events": ["platform.secret_folder.created"],
  },
});

/** `POST /secret-folders/{secretFolderId}/secret-folders`: creates a folder in a folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "createSecretFolder", security: [["productJwt"]] }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: secretFoldersDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, createSecretFolderPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createSecretFolderHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: secretFoldersCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await createSecretFolderHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
