import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { listIdentityProvidersHandler } from "../../../../../modules/identity/services/listIdentityProvidersHandler.ts";
import { listIdentityProvidersQuerySchema } from "../../../../../modules/identity/schemas/listIdentityProvidersQuerySchema.ts";
import { identityProvidersListDocumentSchema } from "../../../../../modules/identity/schemas/identityProvidersListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listIdentityProviders",
    tags: ["identity-providers"],
    summary: "List identity providers",
    description:
      "The OpenID Connect identity providers users of the organization sign in with (single sign-on), without their client secrets. Needs `platform.manage_identity_providers` (403). Default order: oldest first.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[status]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `createdAt`.",
      },
      { name: "fields[identity-providers]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/IdentityProvidersListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_identity_providers",
  },
});

/** `GET /identity-providers`: List identity providers. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listIdentityProviders",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: identityProvidersListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listIdentityProvidersQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listIdentityProvidersHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
