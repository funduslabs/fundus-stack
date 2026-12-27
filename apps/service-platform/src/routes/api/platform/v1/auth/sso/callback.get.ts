import { readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { getSsoCallbackHandler } from "../../../../../../modules/identity/services/getSsoCallbackHandler.ts";
import { ssoCallbackQuerySchema } from "../../../../../../modules/identity/schemas/ssoCallbackQuerySchema.ts";
import { provisionUser } from "../../../../../../modules/directory/services/provisionUser.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getSsoCallback",
    tags: ["auth"],
    summary: "Come back from an identity provider (single sign-on)",
    description:
      "Browser endpoint, the redirection endpoint of the platform as an OAuth 2.1 client of the organization's identity providers; its address is the `redirectUri` of every identity provider. The `state` must belong to a single sign-on in `sso_pending` that the same browser started (interaction cookie) less than 10 minutes ago, and it is used once. The platform redeems the code with the PKCE verifier, which like the `nonce` it derives from the browser's interaction cookie, and the client secret at the provider's token endpoint and verifies the ID token (asymmetric signature by a key of the provider, `iss`, `aud`, `azp`, `exp`, `iat`, `nonce`, `at_hash`), every call through the way out of the gateway. The account is found by provider and `sub` only. An account without a user is linked once by its address, only when `email_verified` is `true` and the domain is one of the provider's `emailDomains`: to the active user with that address that is no break-glass user and has no account at that provider yet, or, while `security.isJustInTimeProvisioningEnabled`, to a new user without roles (`platform.user.created`). Break-glass users never sign in this way. Success sets the session cookie (`method: sso`, no MFA step: MFA is left to the provider, and the platform's ID tokens of the session pass on the `amr` of the provider's ID token) and redirects to the return path of the sign-in. Every failure redirects to the sign-in screen with `error=sso_failed` and nothing else about the reason, and a sign-in that was found ends `failed` (`platform.sign_in.failed`).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "state", in: "query", schema: { type: "string" } },
      { name: "code", in: "query", schema: { type: "string" } },
      { name: "error", in: "query", schema: { type: "string" } },
      { name: "error_description", in: "query", schema: { type: "string" } },
      {
        name: "iss",
        in: "query",
        description: "The issuer of the provider (RFC 9207); when present it must be the configured one.",
        schema: { type: "string" },
      },
    ],
    responses: {
      "302": {
        description:
          "To the return path of the sign-in with the session cookie, or to the sign-in screen with `error=sso_failed`.",
        headers: { Location: { schema: { type: "string", format: "uri" } } },
      },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
    "x-fundus-protocol": "https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/",
  },
});

/** `GET /auth/sso/callback`: Come back from an identity provider (single sign-on). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getSsoCallback",
      security: [],
    }),
    operationResponses({ "302": { headers: ["Location"] } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, {
      schema: ssoCallbackQuerySchema,
      unknownParameters: "ignore",
    });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getSsoCallbackHandler(context.value, { query: query.value, provisionUser });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
