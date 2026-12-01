import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { getJwksHandler, jwksSchema } from "../../../../../../modules/identity/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getJwks",
    tags: ["oidc"],
    summary: "Signing keys of product JWTs, product credentials and ID tokens",
    description:
      "JSON Web Key Set (RFC 7517) of the tenant issuer. It verifies the\nproduct JWT the proxy mints (ADR G-0012 §4), product credentials and\nID tokens. Keys rotate on a schedule: a new key is published at least\ntwice `max-age` before it signs, and an old key stays published at\nleast twice `max-age` after it stopped signing. Verifiers cache the\nset and refetch it once for an unknown `kid`.\n",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{baseHost}",
        description:
          "Base host and the internal service address: products get credentials for any tenant here, naming it in `resource`.",
        variables: { baseHost: { default: "example.com" } },
      },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { "Cache-Control": { $ref: "#/components/headers/CachePublic" } },
        content: { "application/jwk-set+json": { schema: { $ref: "#/components/schemas/Jwks" } } },
      },
    },
    security: [],
    "x-fundus-permission": "public",
  },
});

/** `GET /auth/oauth/jwks`: Signing keys of product JWTs, product credentials and ID tokens. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "getJwks", servers: ["tenantHost", "baseHost"], security: [] }),
    operationResponses({
      "200": { contentType: "application/jwk-set+json", schema: jwksSchema, headers: ["Cache-Control"] },
    }),
  ],
  handler: async (event) => {
    return getJwksHandler(readRequestContext(event));
  },
});
