import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { createIdentityProviderHandler } from "../../../../../modules/identity/services/createIdentityProviderHandler.ts";
import { createIdentityProviderHeadersSchema } from "../../../../../modules/identity/schemas/createIdentityProviderHeadersSchema.ts";
import { identityProvidersCreateDocumentSchema } from "../../../../../modules/identity/schemas/identityProvidersCreateDocumentSchema.ts";
import { identityProvidersDocumentSchema } from "../../../../../modules/identity/schemas/identityProvidersDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createIdentityProvider",
    tags: ["identity-providers"],
    summary: "Add an identity provider",
    description:
      "Adds an OpenID Connect identity provider users sign in with (authorization code flow). Register `redirectUri` of the response at the provider. `clientSecret` is stored encrypted and never returned. Needs `platform.manage_identity_providers` (403). `issuer` must be `https` (also `http` when `platform.oauth.identityProviders.isHttpAllowed` is on), without user name, password, query or fragment, and must not name a loopback, link-local or metadata address; `scopes` (default `openid`, `email`, `profile`) must contain `openid` (422 with `source.pointer`). `emailDomains` names the lower-case domains whose verified addresses the provider may vouch for. Another provider with the same `issuer` and `clientId` is 409 `conflict`. In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/IdentityProvidersCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/IdentityProvidersDocument" },
          },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_identity_providers",
    "x-fundus-events": ["platform.identity_provider.created"],
  },
});

/** `POST /identity-providers`: Add an identity provider. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createIdentityProvider",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: identityProvidersDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createIdentityProviderHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: identityProvidersCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await createIdentityProviderHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
