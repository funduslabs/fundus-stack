import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../services/operationMiddleware.ts";
import { operationResponses } from "../../services/operationResponses.ts";
import { readRequestContext } from "../../services/readRequestContext.ts";
import { getAuthorizationServerMetadataHandler } from "../../modules/identity/services/getAuthorizationServerMetadataHandler.ts";
import { authorizationServerMetadataSchema } from "../../schemas/authorizationServerMetadataSchema.ts";
import { orThrowHttpError } from "../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getAuthorizationServerMetadata",
    tags: ["oauth"],
    summary: "Authorization Server Metadata (RFC 8414)",
    servers: [
      {
        url: "https://{tenantHost}",
        description:
          "Host root: discovery documents are not under `/api` (RFC 8414, RFC 9728, OpenID Connect Discovery).",
        variables: { tenantHost: { default: "acme.example.com" } },
      },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { "Cache-Control": { $ref: "#/components/headers/CachePublic" } },
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/AuthorizationServerMetadata" },
            examples: { tenant: { $ref: "#/components/examples/AuthorizationServerMetadata" } },
          },
        },
      },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
    "x-fundus-protocol": "https://www.rfc-editor.org/rfc/rfc8414",
  },
});

/** `GET /.well-known/oauth-authorization-server`: Authorization Server Metadata (RFC 8414). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getAuthorizationServerMetadata",
      security: [],
    }),
    operationResponses({
      "200": {
        contentType: "application/json",
        schema: authorizationServerMetadataSchema,
        headers: ["Cache-Control"],
      },
    }),
  ],
  handler: async (event) => {
    return getAuthorizationServerMetadataHandler(orThrowHttpError(readRequestContext(event)));
  },
});
