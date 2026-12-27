import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { updateSecretSourceHandler } from "../../../../../modules/secrets/services/updateSecretSourceHandler.ts";
import { updateSecretSourcePathSchema } from "../../../../../modules/secrets/schemas/updateSecretSourcePathSchema.ts";
import { updateSecretSourceHeadersSchema } from "../../../../../modules/secrets/schemas/updateSecretSourceHeadersSchema.ts";
import { secretSourcesUpdateDocumentSchema } from "../../../../../modules/secrets/schemas/secretSourcesUpdateDocumentSchema.ts";
import { secretSourcesDocumentSchema } from "../../../../../modules/secrets/schemas/secretSourcesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateSecretSource",
    tags: ["secrets"],
    summary: "Change a secret source",
    description:
      "Everything but the slug. A new `url` follows the rules of registering a source and is asked for its status first. `meta.state` says what the source answered just now: `ok` with the version of the contract, `unavailable`, `unauthorized` (it refused the platform) or `incompatible`. In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretSourcesUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretSourcesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_secrets",
    "x-fundus-events": ["platform.secret_source.updated"],
  },
});

/** `PATCH /secret-sources/{id}`: changes a secret source. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "updateSecretSource", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretSourcesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateSecretSourcePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateSecretSourceHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: secretSourcesUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await updateSecretSourceHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
