import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { revealSecretFolderHandler } from "../../../../../../modules/secrets/services/revealSecretFolderHandler.ts";
import { revealSecretFolderPathSchema } from "../../../../../../modules/secrets/schemas/revealSecretFolderPathSchema.ts";
import { secretEntriesRevealDocumentSchema } from "../../../../../../modules/secrets/schemas/secretEntriesRevealDocumentSchema.ts";
import { revealSecretFolderResponse200Schema } from "../../../../../../modules/secrets/schemas/revealSecretFolderResponse200Schema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revealSecretFolder",
    tags: ["secrets"],
    summary: "Show the value of a secret of a source",
    description:
      "Like `POST /secrets/{id}/reveal`, for a secret of the source that backs the folder, named by path and name because nothing of a source has an id to look up. Needs the right `reveal` on the folder; for people only (403 `person_required`). The value is in `meta.secret`, read from the source now. Every call that shows one emits an event, stored before the value is sent. A folder of the internal store is 409 `conflict`; a secret the source does not have 404 `secret_not_found`. A source that refuses the platform or breaks the contract is 502 `secret_source_auth_failed` or `secret_source_rejected`, one that cannot be reached 503 `secret_source_unavailable`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretEntriesRevealDocument" } },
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
                  properties: { meta: { $ref: "#/components/schemas/SecretValueMeta" } },
                },
              ],
            },
          },
        },
        headers: {
          ETag: { $ref: "#/components/headers/ETag" },
          "Cache-Control": { $ref: "#/components/headers/NoStore" },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
      "502": { $ref: "#/components/responses/SecretSourceFailed" },
      "503": { $ref: "#/components/responses/SecretSourceUnavailable" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#reveal",
    "x-fundus-events": ["platform.secret.revealed"],
  },
});

/** `POST /secret-folders/{id}/reveal`: shows the value of a secret of the source of a folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "revealSecretFolder", security: [["productJwt"]] }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: revealSecretFolderResponse200Schema,
        headers: ["ETag", "Cache-Control"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, revealSecretFolderPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: secretEntriesRevealDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await revealSecretFolderHandler(context.value, {
      path: path.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
