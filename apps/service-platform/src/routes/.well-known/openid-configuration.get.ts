import { toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../services/operationMiddleware.ts";
import { operationResponses } from "../../services/operationResponses.ts";
import { readRequestContext } from "../../services/readRequestContext.ts";
import { getOpenIdConfigurationHandler } from "../../modules/identity/services/getOpenIdConfigurationHandler.ts";
import { openIdConfigurationSchema } from "../../modules/identity/schemas/openIdConfigurationSchema.ts";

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
      "429": { $ref: "#/components/responses/TooManyRequests" },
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
    ...operationMiddleware({ operationId: "getOpenIdConfiguration", security: [] }),
    operationResponses({
      "200": {
        contentType: "application/json",
        schema: openIdConfigurationSchema,
        headers: ["Cache-Control"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getOpenIdConfigurationHandler(context.value);
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
