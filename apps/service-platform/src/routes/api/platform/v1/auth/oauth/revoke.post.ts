import { readValidatedRequestBody, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { oauthValidationError } from "../../../../../../errors/oauthValidationError.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { refuseSecretInBody } from "../../../../../../services/refuseSecretInBody.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { revokeTokenHandler } from "../../../../../../modules/identity/services/revokeTokenHandler.ts";
import { revokeTokenRequestBodySchema } from "../../../../../../modules/identity/schemas/revokeTokenRequestBodySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revokeToken",
    tags: ["oauth"],
    summary: "Revoke an access or refresh token (RFC 7009)",
    description:
      "Revoking a refresh token revokes the grant: the refresh token and every access token issued from it. The consent stays; the user revokes it under `/organization/users/{userId}/authorized-applications`. Answers 200 for unknown or already revoked tokens, so tokens cannot be probed. Product credential JWTs cannot be revoked; they expire after five minutes.",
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
                description: "Public clients, and optional next to `client_assertion`.",
              },
              client_assertion_type: { type: "string" },
              client_assertion: { type: "string" },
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
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
    "x-fundus-protocol": "https://www.rfc-editor.org/rfc/rfc7009",
    "x-fundus-events": ["platform.token.revoked"],
  },
});

/** `POST /auth/oauth/revoke`: Revoke an access or refresh token (RFC 7009). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "revokeToken",
      security: [],
      errorFormat: { kind: "oauth", contentType: "application/json" },
    }),
    refuseSecretInBody(),
    operationResponses({ "200": {} }),
  ],
  handler: async (event) => {
    const body = await readValidatedRequestBody(event, {
      contentType: "application/x-www-form-urlencoded",
      schema: revokeTokenRequestBodySchema,
      validationError: oauthValidationError,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await revokeTokenHandler(context.value, { body: body.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
