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
import { getIdentityProviderHandler } from "../../../../../modules/identity/services/getIdentityProviderHandler.ts";
import { getIdentityProviderPathSchema } from "../../../../../modules/identity/schemas/getIdentityProviderPathSchema.ts";
import { getIdentityProviderQuerySchema } from "../../../../../modules/identity/schemas/getIdentityProviderQuerySchema.ts";
import { identityProvidersDocumentSchema } from "../../../../../modules/identity/schemas/identityProvidersDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getIdentityProvider",
    tags: ["identity-providers"],
    summary: "Get an identity provider",
    description:
      "Without its client secret. Needs `platform.manage_identity_providers` (403); a provider of another organization is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[identity-providers]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/IdentityProvidersDocument" },
          },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_identity_providers",
  },
});

/** `GET /identity-providers/{id}`: Get an identity provider. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getIdentityProvider",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: identityProvidersDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getIdentityProviderPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getIdentityProviderQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getIdentityProviderHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
