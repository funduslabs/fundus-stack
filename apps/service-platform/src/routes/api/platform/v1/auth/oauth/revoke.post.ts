import { readValidatedRequestBody } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { oauthValidationError } from "../../../../../../http/oauthValidationError.ts";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { revokeTokenHandler, revokeTokenRequestBodySchema } from "../../../../../../modules/oauth/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revokeToken",
    tags: ["oauth"],
    summary: "Revoke an access or refresh token (RFC 7009)",
    description:
      "Revoking a refresh token revokes the grant: the refresh token and every access token issued from it. The consent stays; the user revokes it under `/organization/users/{id}/applications`. Answers 200 for unknown or already revoked tokens, so tokens cannot be probed. Product credential JWTs cannot be revoked; they expire after five minutes.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    requestBody: {
      required: true,
      content: {
        "application/x-www-form-urlencoded": {
          schema: {
            type: "object",
            required: ["token"],
            properties: {
              token: { type: "string" },
              token_type_hint: { type: "string", enum: ["access_token", "refresh_token"] },
              client_id: {
                type: "string",
                description: "Public clients, and confidential ones with `client_secret_post`.",
              },
              client_secret: { type: "string", description: "Only with `client_secret_post`." },
            },
          },
        },
      },
    },
    responses: {
      "200": { description: "Revoked, or nothing to revoke." },
      "400": {
        description: "`invalid_request` or `unsupported_token_type`.",
        content: { "application/json": { schema: { $ref: "#/components/schemas/OAuthError" } } },
      },
      "401": {
        description: "`invalid_client`.",
        content: { "application/json": { schema: { $ref: "#/components/schemas/OAuthError" } } },
      },
      "429": { $ref: "#/components/responses/OAuthTooManyRequests" },
    },
    security: [],
    "x-fundus-permission": "client authentication; only the client's own tokens",
    "x-fundus-events": ["token.revoked"],
  },
});

/** `POST /auth/oauth/revoke`: Revoke an access or refresh token (RFC 7009). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "revokeToken",
      servers: ["tenantHost"],
      security: [],
      errorFormat: { kind: "oauth", contentType: "application/json" },
    }),
    operationResponses({ "200": {} }),
  ],
  handler: async (event) => {
    const body = await readValidatedRequestBody(event, {
      contentType: "application/x-www-form-urlencoded",
      schema: revokeTokenRequestBodySchema,
      validationError: oauthValidationError,
    });
    return revokeTokenHandler(readRequestContext(event), { body });
  },
});
