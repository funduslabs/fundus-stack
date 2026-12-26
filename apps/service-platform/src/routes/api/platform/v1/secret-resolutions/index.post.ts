import {
  JSON_API_MEDIA_TYPE,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { createSecretResolutionHandler } from "../../../../../modules/secrets/services/createSecretResolutionHandler.ts";
import { secretResolutionsCreateDocumentSchema } from "../../../../../modules/secrets/schemas/secretResolutionsCreateDocumentSchema.ts";
import { secretResolutionDocumentSchema } from "../../../../../modules/secrets/schemas/secretResolutionDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createSecretResolution",
    tags: ["secrets"],
    summary: "Resolve the secrets bound to the calling service",
    description:
      "Only for a service account, with a JWT of its own: a person, and a service that acts for one, is 403 `forbidden`. Up to 100 entries, each a `reference` or a `declaredName` of the service's manifest. `meta.secret` holds one result per entry, in their order: the value, or an `error`. A secret that is not bound to the service, one that does not exist and one the service may no longer use are all `secret_not_bound`. Keep values in memory only, and only for a short time.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/SecretResolutionsCreateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretResolutionDocument" } },
        },
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": [],
  },
});

/** `POST /secret-resolutions`: resolves secrets bound to the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "createSecretResolution", security: [["productJwt"]] }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: secretResolutionDocumentSchema,
        headers: ["Cache-Control"],
      },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: secretResolutionsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await createSecretResolutionHandler(context.value, {
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
