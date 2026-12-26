import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { createSecretSourceHandler } from "../../../../../modules/secrets/services/createSecretSourceHandler.ts";
import { createSecretSourceHeadersSchema } from "../../../../../modules/secrets/schemas/createSecretSourceHeadersSchema.ts";
import { secretSourcesCreateDocumentSchema } from "../../../../../modules/secrets/schemas/secretSourcesCreateDocumentSchema.ts";
import { secretSourcesDocumentSchema } from "../../../../../modules/secrets/schemas/secretSourcesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createSecretSource",
    tags: ["secrets"],
    summary: "Register a secret source",
    description:
      "A source serves the contract `secretSource.v1.json` of `@fundusstack/server-sdk/secrets` below its `url`, which must be `https` and must not name a loopback, link-local or metadata address, nor one inside the cluster of the installation; the installation may allow certain hosts only (422). With `isMtlsEnabled`, the source asks for the client certificate that the certificate authority of the organization signs. The platform asks the source for its status first. `meta.state` says what the source answered just now: `ok` with the version of the contract, `unavailable`, `unauthorized` (it refused the platform) or `incompatible`. One that is not usable yet is registered all the same, so that it can be configured; an `incompatible` one is 422. A slug the organization already uses is 409 `slug_taken`. In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretSourcesCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretSourcesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_secrets",
    "x-fundus-events": ["platform.secret_source.created"],
  },
});

/** `POST /secret-sources`: registers a secret source. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "createSecretSource", security: [["productJwt"]] }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: secretSourcesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createSecretSourceHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: secretSourcesCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await createSecretSourceHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
