import { readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { authorizeHandler } from "../../../../../../modules/identity/services/authorizeHandler.ts";
import { authorizeQuerySchema } from "../../../../../../modules/identity/schemas/authorizeQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "authorize",
    tags: ["oauth"],
    summary: "Start an authorization (code flow with PKCE)",
    description:
      "Browser endpoint. Without a session the platform shows its sign-in\nscreen first (`/sign-in?returnTo=<this request>`, which repeats the\nrequest after the sign-in), then the consent screen\n(`/consent?authorization=<id>`, see `GET /auth/authorizations/{id}`)\nwhen the user has not yet consented, and finally redirects to\n`redirect_uri` with `code` and `state` (and `iss`, RFC 9207).\n\nChecks, in order:\n\n1. `client_id` and `redirect_uri` must match a registered, active\n   application exactly; otherwise an error page (400) is shown and\n   the browser is **not** redirected.\n2. `response_type=code`, `code_challenge` and\n   `code_challenge_method=S256` are required (OAuth 2.1); `plain` is\n   refused.\n3. `resource` names at most one product resource declared by a\n   manifest (RFC 8707). Without `resource`, `scope` must contain\n   `openid` (sign-in with Fundus).\n4. With `resource`: the product is enabled for the organization and the\n   user holds `<slug>.use`; otherwise `error=access_denied`.\n5. Consent: per user, application and product for `resource`, and\n   per user and application for sign-in (`openid`). A remembered\n   consent is not asked again unless `prompt=consent`.\n\nErrors after step 1 are redirected as `error`, `error_description`,\n`state` and `iss` (RFC 6749 §4.1.2.1). Blocked applications get\nthe 400 page like unknown ones. A request whose parameters do not\nmatch this document (a missing `code_challenge`, `plain`, a\nmalformed `redirect_uri`) is the 400 page as well, without a\nredirect; parameters this document does not list are ignored\n(RFC 6749 §3.1). Codes are valid for 60 seconds, single use and\nbound to the client, `redirect_uri`, the PKCE challenge, `resource`,\n`nonce` and the session. Consents are recorded at\n`POST /auth/authorizations/{id}/decide`, so this operation emits\nno event.\n",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "response_type", in: "query", required: true, schema: { const: "code" } },
      { name: "client_id", in: "query", required: true, schema: { type: "string" } },
      {
        name: "redirect_uri",
        in: "query",
        required: true,
        description: "Exactly one of the application's registered `redirect_uris`.",
        schema: { type: "string", format: "uri" },
      },
      {
        name: "code_challenge",
        in: "query",
        required: true,
        description: "BASE64URL(SHA-256(code_verifier)), RFC 7636.",
        schema: { type: "string", pattern: "^[A-Za-z0-9_-]{43}$" },
      },
      { name: "code_challenge_method", in: "query", required: true, schema: { const: "S256" } },
      {
        name: "state",
        in: "query",
        description: "Returned unchanged; clients should always send it.",
        schema: { type: "string", maxLength: 512 },
      },
      {
        name: "resource",
        in: "query",
        description:
          "The product resource (RFC 8707), as in its Protected Resource Metadata: `https://<tenant-host>/api/mcp-gateway/mcp/sales`. At most one.",
        schema: { type: "string", format: "uri" },
      },
      {
        name: "scope",
        in: "query",
        description:
          "Space-separated, only `openid`, `profile`, `email` and `offline_access` (accepted and ignored: refresh tokens are always issued). Required with `openid` when `resource` is absent.",
        schema: { type: "string", examples: ["openid profile email"] },
      },
      {
        name: "nonce",
        in: "query",
        description: "Copied into the ID token; required when `scope` contains `openid`.",
        schema: { type: "string", maxLength: 255 },
      },
      {
        name: "prompt",
        in: "query",
        description:
          "`none`: no screens; fails with `login_required` or `consent_required`. `login`: sign in again even with a session. `consent`: ask for consent again.",
        schema: { type: "string", enum: ["none", "login", "consent"] },
      },
      {
        name: "max_age",
        in: "query",
        description: "Seconds since the last authentication after which the user must sign in again (OIDC).",
        schema: { type: "integer", minimum: 0 },
      },
      {
        name: "login_hint",
        in: "query",
        description: "Email address to prefill on the sign-in screen.",
        schema: { type: "string" },
      },
    ],
    responses: {
      "302": {
        description:
          "Redirect to the sign-in or consent screen, or to `redirect_uri` with `code`, `state` and `iss`, or with `error`, `error_description`, `state` and `iss`.",
        headers: { Location: { schema: { type: "string", format: "uri" } } },
      },
      "400": {
        description:
          "Unknown `client_id`, unregistered `redirect_uri` or a blocked application: an error page, no redirect.",
        content: { "text/html": { schema: { type: "string" } } },
      },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-protocol": "https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/",
  },
});

/** `GET /auth/oauth/authorize`: Start an authorization (code flow with PKCE). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "authorize",
      security: [],
      errorFormat: { kind: "html", contentType: "text/html; charset=utf-8" },
    }),
    operationResponses({ "302": { headers: ["Location"] } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, {
      schema: authorizeQuerySchema,
      unknownParameters: "ignore",
    });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await authorizeHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
