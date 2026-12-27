import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { importSecretFolderHandler } from "../../../../../../modules/secrets/services/importSecretFolderHandler.ts";
import { fingerprintKeyOf } from "../../../../../../modules/secrets/services/fingerprintKeyOf.ts";
import { importSecretFolderPathSchema } from "../../../../../../modules/secrets/schemas/importSecretFolderPathSchema.ts";
import { importSecretFolderHeadersSchema } from "../../../../../../modules/secrets/schemas/importSecretFolderHeadersSchema.ts";
import { secretFoldersImportDocumentSchema } from "../../../../../../modules/secrets/schemas/secretFoldersImportDocumentSchema.ts";
import { importSecretFolderResponse200Schema } from "../../../../../../modules/secrets/schemas/importSecretFolderResponse200Schema.ts";
import { ENV_IMPORT_MAX_BYTES } from "../../../../../../modules/secrets/constants/ENV_IMPORT_MAX_BYTES.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "importSecretFolder",
    tags: ["secrets"],
    summary: "Import a .env file into a folder",
    description:
      "Creates a secret for each `NAME=value` of the file, all or none. Needs the right `write` on the folder. The file is read as Node.js reads one: comments, empty lines, `export`, quotes and values of several lines; the last of a repeated name counts. A secret the folder already has is left alone, or gets the new value with `shouldReplace`; `meta` says what became of each name. A file with an entry that cannot be a secret, with none or with more than 200 is 422, and the error names the line of the entry, never its text. More folders and secrets than `platform.secrets.maxEntriesPerTenant` are 409 `secret_limit_reached`, a folder that a source backs 409 `secret_folder_read_only`. Values are never returned, and there is no export. In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretFoldersImportDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/SecretFoldersDocument" },
                {
                  type: "object",
                  required: ["meta"],
                  properties: { meta: { $ref: "#/components/schemas/SecretImportMeta" } },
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
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#write",
    "x-fundus-events": ["platform.secret.created", "platform.secret.updated"],
  },
});

/** `POST /secret-folders/{id}/import`: imports a `.env` file into a folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "importSecretFolder",
      security: [["productJwt"]],
      maxBodyBytes: ENV_IMPORT_MAX_BYTES,
    }),
    idempotency({ fingerprintKeyOf }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: importSecretFolderResponse200Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, importSecretFolderPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, importSecretFolderHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: secretFoldersImportDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await importSecretFolderHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
