import { toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { getJwksHandler } from "../../../../../../modules/identity/services/getJwksHandler.ts";
import { jwksSchema } from "../../../../../../modules/identity/schemas/jwksSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getJwks",
    tags: ["oidc"],
    summary: "Signing keys of product JWTs, product credentials and ID tokens",
    description:
      "JSON Web Key Set (RFC 7517) of the tenant issuer. It verifies the\nproduct JWT the proxy mints, product credentials and\nID tokens. Keys rotate on a schedule: a new key is published at least\ntwice `max-age` before it signs, and an old key stays published at\nleast twice `max-age` after it stopped signing. Verifiers cache the\nset and refetch it once for an unknown `kid`.\n",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description:
          "Operator address: products read the JWKS here, or at the address of any tenant (an internal address must reach the service with one of them as `Host`).",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { "Cache-Control": { $ref: "#/components/headers/CachePublic" } },
        content: { "application/jwk-set+json": { schema: { $ref: "#/components/schemas/Jwks" } } },
      },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
    "x-fundus-protocol": "https://www.rfc-editor.org/rfc/rfc7517",
  },
});

/** `GET /auth/oauth/jwks`: Signing keys of product JWTs, product credentials and ID tokens. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "getJwks", security: [] }),
    operationResponses({
      "200": { contentType: "application/jwk-set+json", schema: jwksSchema, headers: ["Cache-Control"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getJwksHandler();
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
