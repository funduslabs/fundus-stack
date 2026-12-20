import { peerCommonNameOf } from "@fundusstack/mtls";
import { readValidatedRequestBody, toHttpError } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { oauthValidationError } from "../../../../../../errors/oauthValidationError.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { refuseSecretInBody } from "../../../../../../services/refuseSecretInBody.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { tokenHandler } from "../../../../../../modules/identity/services/tokenHandler.ts";
import { tokenRequestBodySchema } from "../../../../../../modules/identity/schemas/tokenRequestBodySchema.ts";
import { tokenResponse200Schema } from "../../../../../../modules/identity/schemas/tokenResponse200Schema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "token",
    tags: ["oauth"],
    summary: "Exchange a code, refresh a token, or get the JWT of a service",
    description:
      "One endpoint, five grants (`grant_type`):\n\n- **`authorization_code`**: `code`, `redirect_uri` and\n  `code_verifier`. Codes are single-use and valid for 60 seconds; a\n  reused code revokes every token issued from it, and a code whose\n  browser session was signed out, revoked or expired is\n  `invalid_grant`.\n- **`refresh_token`**: `refresh_token`, optionally `resource` (must be\n  the one of the original grant). Refresh tokens rotate on every use\n  (OAuth 2.1 §4.3.1); a reused refresh token revokes the whole grant.\n  A refresh fails with `invalid_grant` once the user is deactivated,\n  the consent revoked, the application blocked, or, for a product\n  resource, the product disabled or `<slug>.use` withdrawn.\n- **`client_credentials`**: the services of the installation get a JWT for\n  themselves, one per tenant and receiver (policy § 9.7 (3)), see\n  `ClientCredentialsRequest`. Any other service account gets an opaque access\n  token instead (FUN-211); an application is `unauthorized_client`.\n- **`urn:ietf:params:oauth:grant-type:token-exchange`** (RFC 8693): a service\n  of the installation exchanges the JWT it received for a JWT of another\n  service (policy § 9.7 (1)), see `TokenExchangeRequest`. The new JWT keeps\n  `sub` and `tenantId`, has the requested service as `aud` and the calling\n  service in `act`. A `subject_token` issued to another service, an expired\n  one or one of another tenant is `invalid_grant`.\n\n  `service-gateway` exchanges the session ID\n  (`subject_token_type` `urn:fundus:params:oauth:token-type:session_id`) or\n  the service account's access token (`…:access_token`) of a client for\n  the JWT of the receiver instead (policy § 9.2 (6), § 9.5 (2)). It sends\n  `client_id` `service-gateway` and authenticates with the client\n  certificate of its mutual TLS connection alone (`tls_client_auth`,\n  RFC 8705); no other client may present a session ID or an opaque token.\n  The JWT has the client's principal as `sub` and no `act`.\n- **`urn:ietf:params:oauth:grant-type:jwt-bearer`** (RFC 7523): a service\n  of the installation gets a JWT for a user outside a request (policy\n  § 9.7 (2)), see `JwtBearerRequest`. It authenticates with\n  `private_key_jwt` only, presents an assertion for the user, and gets the\n  JWT only while SpiceDB holds the user's delegation to it for the\n  requested receiver (`POST /auth/delegations`): `sub` the user, `act` the\n  service. Without a delegation, after its revocation or expiry, for a\n  deactivated user or a user of another tenant, and for an assertion that\n  is not valid or was used before, it is `invalid_grant`.\n\nClient authentication: public clients send `client_id` in the body\n(`token_endpoint_auth_method: none`); confidential applications use\n`client_secret_basic`, or `private_key_jwt` with\n`client_assertion_type` and `client_assertion`, each only the method\nit registered; a `client_secret` in the body is `invalid_client`.\nServices use the\nsecret referenced in `fundus.config.yaml` with `client_secret_basic`, or the\nkeys configured there with `private_key_jwt`.\nResponses carry `Cache-Control: no-store`.\n\nIssuing and rotating tokens emits no event (consents do, at\n`/auth/oauth/authorize`); revoking a grant because a code or refresh\ntoken was reused emits `platform.token.revoked` with `reason: reuse_detected`.\n\nWhile a tenant is being deleted its host serves only this endpoint and\n`POST /deletion-confirmations`, and it issues only the JWT of a service\nwith `audience: platform`; every other grant is `404` there.\n",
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
              { $ref: "#/components/schemas/TokenExchangeRequest" },
              { $ref: "#/components/schemas/JwtBearerRequest" },
            ],
            discriminator: {
              propertyName: "grant_type",
              mapping: {
                authorization_code: "#/components/schemas/AuthorizationCodeRequest",
                refresh_token: "#/components/schemas/RefreshTokenRequest",
                client_credentials: "#/components/schemas/ClientCredentialsRequest",
                "urn:ietf:params:oauth:grant-type:token-exchange":
                  "#/components/schemas/TokenExchangeRequest",
                "urn:ietf:params:oauth:grant-type:jwt-bearer": "#/components/schemas/JwtBearerRequest",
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
            serviceCredential: {
              summary: "JWT of a service for itself (Authorization: Basic base64(mcp-gateway:<secret>))",
              value: {
                grant_type: "client_credentials",
                resource: "urn:fundus:tenant:019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d70",
                audience: "platform",
              },
            },
            tokenExchange: {
              summary:
                "JWT of another service for the caller (Authorization: Basic base64(mcp-gateway:<secret>))",
              value: {
                grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
                subject_token: "<the JWT the service received>",
                subject_token_type: "urn:ietf:params:oauth:token-type:access_token",
                audience: "platform",
              },
            },
            jwtBearer: {
              summary: "JWT of a service for a user outside a request (private_key_jwt)",
              value: {
                grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
                assertion: "<a JWT the service signed for the user>",
                audience: "platform",
                client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
                client_assertion: "<the client assertion of the service>",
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
          'RFC 6749 §5.2 and RFC 8707 errors:\n\n| `error` | When |\n| --- | --- |\n| `invalid_request` | missing or repeated parameter, missing `code_verifier`, more than one `resource` |\n| `invalid_grant` | code expired, used or not issued to this client, wrong `redirect_uri` or `code_verifier`; refresh token unknown, used or revoked; user deactivated; consent revoked; `subject_token` expired, of another tenant, not issued to the calling service or not signed by the platform; `assertion` not valid, used before, or for a user who does not delegate to the service for the receiver |\n| `unauthorized_client` | the application is blocked, or the grant is not allowed for this client (`client_credentials`, `token-exchange` and `jwt-bearer` for an application, `jwt-bearer` for a service with `client_secret_basic`) |\n| `unsupported_grant_type` | any other `grant_type` |\n| `invalid_scope` | a scope other than `openid`, `profile`, `email`, `offline_access`, or any `scope` with `client_credentials` |\n| `invalid_target` | `resource` unknown, not the product of the grant, or, for `client_credentials`, `token-exchange` and `jwt-bearer`, a tenant that does not exist or is suspended, an `audience` that is no other service of the installation or that the tenant has not enabled, `secret-provider` for any grant but `client_credentials`, or a calling service whose product the tenant has not enabled (except for `client_credentials` with `audience: platform`) |\n\nFor the JWT of a service, an unknown or suspended tenant and a tenant that\nhas not enabled the product are the same `invalid_target`, with the\n`error_description` "this product is not enabled for the tenant".\n',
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
          "`invalid_client`: client authentication failed (unknown client, wrong secret, a service secret or key that is not configured, an application for `client_credentials`, `service-gateway` without its client certificate of the internal authority or with a secret or assertion).",
        headers: {
          "WWW-Authenticate": { schema: { type: "string", examples: ['Basic realm="fundus"'] } },
          "Cache-Control": { $ref: "#/components/headers/NoStore" },
        },
        content: { "application/json": { schema: { $ref: "#/components/schemas/OAuthError" } } },
      },
      "429": { $ref: "#/components/responses/OAuthTooManyRequests" },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
    "x-fundus-protocol": "https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/",
    "x-fundus-events": ["platform.token.revoked"],
  },
});

/** `POST /auth/oauth/token`: Exchange a code, refresh a token, or get the JWT of a service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "token",
      security: [],
      errorFormat: { kind: "oauth", contentType: "application/json" },
      shouldServeTenantBeingDeleted: true,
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
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const peerName = peerCommonNameOf(event.req.runtime?.node?.req.socket);
    const result = await tokenHandler(context.value, { body: body.value, peerName });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
