import { readValidatedRequestBody, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { oauthValidationError } from "../../../../../../errors/oauthValidationError.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { clientRegistrationRequestSchema } from "../../../../../../modules/identity/schemas/clientRegistrationRequestSchema.ts";
import { clientRegistrationResponseSchema } from "../../../../../../modules/identity/schemas/clientRegistrationResponseSchema.ts";
import { registerClientHandler } from "../../../../../../modules/identity/services/registerClientHandler.ts";

defineRouteMeta({
  openAPI: {
    operationId: "registerClient",
    tags: ["oauth"],
    summary: "Register an application (Dynamic Client Registration, RFC 7591)",
    description:
      "Open registration without an initial access token, so MCP clients\nregister themselves. The registration is the\n`applications` resource of the organization, `status: active`; admins\ncan block it. Rate-limited per client address.\n\nRules:\n\n- `redirect_uris` are `https` URLs, loopback URLs\n  (`http://127.0.0.1:<any port>/…`, `http://[::1]:…`,\n  `http://localhost:…`; the port is ignored when matching, RFC 8252\n  §7.3) or private-use schemes (`com.example.app:/callback`). No\n  fragments, no wildcards.\n- `grant_types` are `authorization_code` and `refresh_token`;\n  `client_credentials` is reserved for products\n  (`invalid_client_metadata`).\n- `token_endpoint_auth_method: none` registers a public client (the\n  default, for native and MCP clients); `client_secret_basic`\n  returns a `client_secret`, shown once; `private_key_jwt` needs\n  exactly one of `jwks` and `jwks_uri` (RFC 7523).\n- `client_name` is shown on the consent screen and in the lists of\n  admins and users, together with the host of the redirect URIs, so\n  users can tell look-alike names apart.\n\nReading, updating or deleting a registration with a registration\naccess token (RFC 7592) is not supported; a client that needs other\nmetadata registers again.\n",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    requestBody: {
      required: true,
      content: { "application/json": { schema: { $ref: "#/components/schemas/ClientRegistrationRequest" } } },
    },
    responses: {
      "201": {
        description: "Created",
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
        content: {
          "application/json": { schema: { $ref: "#/components/schemas/ClientRegistrationResponse" } },
        },
      },
      "400": {
        description: "`invalid_redirect_uri` or `invalid_client_metadata` (RFC 7591 §3.2.2).",
        content: { "application/json": { schema: { $ref: "#/components/schemas/OAuthError" } } },
      },
      "429": { $ref: "#/components/responses/OAuthTooManyRequests" },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
    "x-fundus-protocol": "https://www.rfc-editor.org/rfc/rfc7591",
    "x-fundus-events": ["platform.application.registered"],
  },
});

/** `POST /auth/oauth/register`: Register an application (Dynamic Client Registration, RFC 7591). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "registerClient",
      security: [],
      errorFormat: { kind: "oauth", contentType: "application/json" },
    }),
    operationResponses({
      "201": {
        contentType: "application/json",
        schema: clientRegistrationResponseSchema,
        headers: ["Cache-Control"],
      },
    }),
  ],
  handler: async (event) => {
    const body = await readValidatedRequestBody(event, {
      contentType: "application/json",
      schema: clientRegistrationRequestSchema,
      validationError: oauthValidationError,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await registerClientHandler(context.value, { body: body.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
