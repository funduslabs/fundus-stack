import { readValidatedRequestBody } from "@funduslabs/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { oauthValidationError } from "../../../../../../http/oauthValidationError.ts";
import {
  operationMiddleware,
  operationResponses,
  refuseSecretInBody,
} from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  tokenHandler,
  tokenRequestBodySchema,
  tokenResponse200Schema,
} from "../../../../../../modules/oauth/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "token",
    tags: ["oauth"],
    summary: "Exchange a code, refresh a token, or get a product credential",
    description:
      "One endpoint, three grants (`grant_type`):\n\n- **`authorization_code`**: `code`, `redirect_uri` and\n  `code_verifier`. Codes are single-use and valid for 60 seconds; a\n  reused code revokes every token issued from it, and a code whose\n  browser session was signed out, revoked or expired is\n  `invalid_grant`.\n- **`refresh_token`**: `refresh_token`, optionally `resource` (must be\n  the one of the original grant). Refresh tokens rotate on every use\n  (OAuth 2.1 §4.3.1); a reused refresh token revokes the whole grant.\n  A refresh fails with `invalid_grant` once the user is deactivated,\n  the consent revoked, the application blocked, or, for a product\n  resource, the product disabled or `<slug>.use` withdrawn.\n- **`client_credentials`**: products only (ADR G-0012 §5.2), see\n  `ClientCredentialsRequest`.\n\nClient authentication: public clients send `client_id` in the body\n(`token_endpoint_auth_method: none`); confidential applications use\n`client_secret_basic`, or `private_key_jwt` with\n`client_assertion_type` and `client_assertion`, each only the method\nit registered; a `client_secret` in the body is `invalid_client`.\nProducts use the\nsecret referenced in `fundus.config.yaml` with `client_secret_basic`.\nResponses carry `Cache-Control: no-store`.\n\nIssuing and rotating tokens emits no event (consents do, at\n`/auth/oauth/authorize`); revoking a grant because a code or refresh\ntoken was reused emits `platform.token.revoked` with `reason: reuse_detected`.\n",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description:
          "Operator address and the internal service address: products get credentials for any tenant here, naming it in `resource`.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    requestBody: {
      required: true,
      content: {
        "application/x-www-form-urlencoded": {
          schema: {
            oneOf: [
              { $ref: "#/components/schemas/AuthorizationCodeRequest" },
              { $ref: "#/components/schemas/RefreshTokenRequest" },
              { $ref: "#/components/schemas/ClientCredentialsRequest" },
            ],
            discriminator: {
              propertyName: "grant_type",
              mapping: {
                authorization_code: "#/components/schemas/AuthorizationCodeRequest",
                refresh_token: "#/components/schemas/RefreshTokenRequest",
                client_credentials: "#/components/schemas/ClientCredentialsRequest",
              },
            },
          },
          examples: {
            authorizationCode: {
              value: {
                grant_type: "authorization_code",
                client_id: "019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d73",
                code: "c0d3...",
                redirect_uri: "http://127.0.0.1:33418/callback",
                code_verifier: "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
              },
            },
            productCredential: {
              summary: "Product credential (Authorization: Basic base64(mcp-gateway:<secret>))",
              value: {
                grant_type: "client_credentials",
                resource: "urn:fundus:tenant:019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d70",
              },
            },
          },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
        content: {
          "application/json": {
            schema: {
              oneOf: [
                { $ref: "#/components/schemas/UserTokenResponse" },
                { $ref: "#/components/schemas/ProductCredentialResponse" },
              ],
            },
          },
        },
      },
      "400": {
        description:
          'RFC 6749 §5.2 and RFC 8707 errors:\n\n| `error` | When |\n| --- | --- |\n| `invalid_request` | missing or repeated parameter, missing `code_verifier`, more than one `resource` |\n| `invalid_grant` | code expired, used or not issued to this client, wrong `redirect_uri` or `code_verifier`; refresh token unknown, used or revoked; user deactivated; consent revoked |\n| `unauthorized_client` | the application is blocked, or the grant is not allowed for this client (`client_credentials` for anything but a product) |\n| `unsupported_grant_type` | any other `grant_type` |\n| `invalid_scope` | a scope other than `openid`, `profile`, `email`, `offline_access`, or any `scope` with `client_credentials` |\n| `invalid_target` | `resource` unknown, not the product of the grant, or, for `client_credentials`, a tenant that does not exist or has not enabled the product |\n\nFor product credentials, an unknown tenant and a tenant that has\nnot enabled the product are the same `invalid_target`, with the\n`error_description` "this product is not enabled for the tenant".\n',
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/OAuthError" },
            examples: {
              notEnabled: {
                value: {
                  error: "invalid_target",
                  error_description: "this product is not enabled for the tenant",
                },
              },
            },
          },
        },
      },
      "401": {
        description:
          "`invalid_client`: client authentication failed (unknown client, wrong secret, a product secret that is not configured).",
        headers: {
          "WWW-Authenticate": { schema: { type: "string", examples: ['Basic realm="fundus"'] } },
          "Cache-Control": { $ref: "#/components/headers/NoStore" },
        },
        content: { "application/json": { schema: { $ref: "#/components/schemas/OAuthError" } } },
      },
      "429": { $ref: "#/components/responses/OAuthTooManyRequests" },
    },
    security: [],
    "x-fundus-permission": "client authentication; for product credentials, the product principal",
    "x-fundus-protocol": "https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/",
    "x-fundus-events": ["platform.token.revoked"],
  },
});

/** `POST /auth/oauth/token`: Exchange a code, refresh a token, or get a product credential. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "token",
      servers: ["tenantHost", "operatorHost"],
      security: [],
      errorFormat: { kind: "oauth", contentType: "application/json" },
    }),
    refuseSecretInBody(),
    operationResponses({
      "200": { contentType: "application/json", schema: tokenResponse200Schema, headers: ["Cache-Control"] },
    }),
  ],
  handler: async (event) => {
    const body = await readValidatedRequestBody(event, {
      contentType: "application/x-www-form-urlencoded",
      schema: tokenRequestBodySchema,
      validationError: oauthValidationError,
    });
    return tokenHandler(readRequestContext(event), { body });
  },
});
