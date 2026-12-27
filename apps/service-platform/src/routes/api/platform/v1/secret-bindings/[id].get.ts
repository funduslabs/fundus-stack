import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { getSecretBindingHandler } from "../../../../../modules/secrets/services/getSecretBindingHandler.ts";
import { getSecretBindingPathSchema } from "../../../../../modules/secrets/schemas/getSecretBindingPathSchema.ts";
import { getSecretBindingQuerySchema } from "../../../../../modules/secrets/schemas/getSecretBindingQuerySchema.ts";
import { secretBindingsDocumentSchema } from "../../../../../modules/secrets/schemas/secretBindingsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getSecretBinding",
    tags: ["secrets"],
    summary: "Read a binding",
    description: "For the service itself and whoever holds a right on the folder of the secret.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[secret-bindings]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretBindingsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/binding#view",
  },
});

/** `GET /secret-bindings/{id}`: reads a binding. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "getSecretBinding", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretBindingsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getSecretBindingPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getSecretBindingQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getSecretBindingHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
