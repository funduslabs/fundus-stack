import { toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { getUserinfoHandler } from "../../../../../../modules/identity/services/getUserinfoHandler.ts";
import { userinfoClaimsSchema } from "../../../../../../modules/identity/schemas/userinfoClaimsSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getUserinfo",
    tags: ["oidc"],
    summary: "Claims about the signed-in user (OIDC UserInfo)",
    description:
      "Takes an access token of a grant with `openid`, with or without `resource`. Returns the claims the granted `scope` covers; `sub` and `tenantId` always. Fails for deactivated users, revoked consents and blocked applications.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    responses: {
      "200": {
        description: "OK",
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
        content: { "application/json": { schema: { $ref: "#/components/schemas/UserinfoClaims" } } },
      },
      "401": {
        description:
          "`invalid_token` (RFC 6750): missing, expired or revoked, or not from a grant with `openid`.",
        headers: {
          "WWW-Authenticate": { schema: { type: "string", examples: ['Bearer error="invalid_token"'] } },
        },
        content: { "application/json": { schema: { $ref: "#/components/schemas/OAuthError" } } },
      },
      "429": { $ref: "#/components/responses/OAuthTooManyRequests" },
    },
    security: [{ oauthAccessToken: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-protocol": "https://openid.net/specs/openid-connect-core-1_0.html",
  },
});

/** `GET /auth/oauth/userinfo`: Claims about the signed-in user (OIDC UserInfo). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getUserinfo",
      security: [["oauthAccessToken"]],
      errorFormat: { kind: "oauth", contentType: "application/json" },
    }),
    operationResponses({
      "200": { contentType: "application/json", schema: userinfoClaimsSchema, headers: ["Cache-Control"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getUserinfoHandler(context.value);
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
