import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../http/middlewares/index.ts";
import { readRequestContext } from "../../http/readRequestContext.ts";
import { getOpenIdConfigurationHandler, openIdConfigurationSchema } from "../../modules/oauth/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getOpenIdConfiguration",
    tags: ["oauth"],
    summary: "OpenID Connect Discovery",
    description:
      "The Authorization Server Metadata plus the OpenID Connect fields. Both documents describe the same server and agree on every shared field.",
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
        content: { "application/json": { schema: { $ref: "#/components/schemas/OpenIdConfiguration" } } },
      },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
    "x-fundus-protocol": "https://openid.net/specs/openid-connect-discovery-1_0.html",
  },
});

/** `GET /.well-known/openid-configuration`: OpenID Connect Discovery. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "getOpenIdConfiguration", servers: ["tenantHost"], security: [] }),
    operationResponses({
      "200": {
        contentType: "application/json",
        schema: openIdConfigurationSchema,
        headers: ["Cache-Control"],
      },
    }),
  ],
  handler: async (event) => {
    return getOpenIdConfigurationHandler(readRequestContext(event));
  },
});
