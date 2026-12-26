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
import { createSecretFolderGrantHandler } from "../../../../../../../modules/secrets/services/createSecretFolderGrantHandler.ts";
import { createSecretFolderGrantPathSchema } from "../../../../../../../modules/secrets/schemas/createSecretFolderGrantPathSchema.ts";
import { createSecretFolderGrantHeadersSchema } from "../../../../../../../modules/secrets/schemas/createSecretFolderGrantHeadersSchema.ts";
import { secretFolderGrantsCreateDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretFolderGrantsCreateDocumentSchema.ts";
import { secretFolderGrantsDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretFolderGrantsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";
import { DIRECTORY_OPERATIONS } from "../../../../../../../modules/directory/services/DIRECTORY_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createSecretFolderGrant",
    tags: ["secrets"],
    summary: "Give a right on a folder",
    description:
      "Gives a user, team or service account a right on this folder and everything below. Needs the right `manage` on the folder, which includes giving rights one does not hold. `list` is included in every other right. `reveal` is for people only: for a service account it is 422 `people_only_permission`, and one in a team does not get it. An unknown principal is 422 `grantee_unknown`; a right the principal was already given on this folder is 409 `secret_folder_grant_exists`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "secretFolderId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/IdempotencyKey" },
    ],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/SecretFolderGrantsCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretFolderGrantsDocument" } },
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
    "x-fundus-events": ["platform.secret_folder.grant_created"],
  },
});

/** `POST /secret-folders/{secretFolderId}/secret-folder-grants`: gives a right on a folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "createSecretFolderGrant", security: [["productJwt"]] }),
    idempotency(),
    operationResponses({
      "201": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: secretFolderGrantsDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, createSecretFolderGrantPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createSecretFolderGrantHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: secretFolderGrantsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await createSecretFolderGrantHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
      directory: DIRECTORY_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
