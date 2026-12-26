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
import { getSecretHandler } from "../../../../../modules/secrets/services/getSecretHandler.ts";
import { getSecretPathSchema } from "../../../../../modules/secrets/schemas/getSecretPathSchema.ts";
import { getSecretQuerySchema } from "../../../../../modules/secrets/schemas/getSecretQuerySchema.ts";
import { getSecretResponse200Schema } from "../../../../../modules/secrets/schemas/getSecretResponse200Schema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getSecret",
    tags: ["secrets"],
    summary: "Read a secret without its value",
    description:
      "Needs the right `list` on its folder. `meta.rights` holds the caller's rights on the secret.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[secrets]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretDetailsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/secret#view",
  },
});

/** `GET /secrets/{id}`: reads a secret without its value. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "getSecret", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: getSecretResponse200Schema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getSecretPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getSecretQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getSecretHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
