import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { updateIdentityProviderHandler } from "../../../../../modules/identity/services/updateIdentityProviderHandler.ts";
import { updateIdentityProviderHeadersSchema } from "../../../../../modules/identity/schemas/updateIdentityProviderHeadersSchema.ts";
import { updateIdentityProviderPathSchema } from "../../../../../modules/identity/schemas/updateIdentityProviderPathSchema.ts";
import { identityProvidersDocumentSchema } from "../../../../../modules/identity/schemas/identityProvidersDocumentSchema.ts";
import { identityProvidersUpdateDocumentSchema } from "../../../../../modules/identity/schemas/identityProvidersUpdateDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateIdentityProvider",
    tags: ["identity-providers"],
    summary: "Update, disable or enable an identity provider",
    description:
      "Needs `platform.manage_identity_providers` (403). `issuer` and `scopes` follow the rules of adding a provider (422); another provider's `issuer` and `clientId` is 409 `conflict`. `clientSecret` replaces the stored secret and sets `clientSecretUpdatedAt`; it is never returned. While the organization enforces single sign-on, disabling its last active provider is 409 `identity_provider_required`. In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/IdentityProvidersUpdateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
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
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_identity_providers",
    "x-fundus-events": ["platform.identity_provider.updated"],
  },
});

/** `PATCH /identity-providers/{id}`: Update, disable or enable an identity provider. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateIdentityProvider",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: identityProvidersDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateIdentityProviderPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateIdentityProviderHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: identityProvidersUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await updateIdentityProviderHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
