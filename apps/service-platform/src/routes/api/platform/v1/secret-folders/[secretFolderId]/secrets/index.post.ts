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
import { createSecretHandler } from "../../../../../../../modules/secrets/services/createSecretHandler.ts";
import { fingerprintKeyOf } from "../../../../../../../modules/secrets/services/fingerprintKeyOf.ts";
import { createSecretPathSchema } from "../../../../../../../modules/secrets/schemas/createSecretPathSchema.ts";
import { createSecretHeadersSchema } from "../../../../../../../modules/secrets/schemas/createSecretHeadersSchema.ts";
import { secretsCreateDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretsCreateDocumentSchema.ts";
import { secretsDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createSecret",
    tags: ["secrets"],
    summary: "Create a secret in a folder",
    description:
      "Needs the right `write` on the folder. The value is encrypted and never returned here; only `POST /secrets/{id}/reveal` shows it. Name and place never change, because references name them. A name the folder already has is 409 `name_taken`; more folders and secrets than `platform.secrets.maxEntriesPerTenant` are 409 `secret_limit_reached`. A folder that a source backs is read-only here: 409 `secret_folder_read_only`. In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "secretFolderId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/IdempotencyKey" },
    ],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretsCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretsDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#write",
    "x-fundus-events": ["platform.secret.created"],
  },
});

/** `POST /secret-folders/{secretFolderId}/secrets`: creates a secret in a folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "createSecret", security: [["productJwt"]] }),
    idempotency({ fingerprintKeyOf }),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: secretsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, createSecretPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createSecretHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: secretsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await createSecretHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
