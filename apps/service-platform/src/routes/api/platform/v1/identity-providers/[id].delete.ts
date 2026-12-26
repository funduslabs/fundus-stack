import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { deleteIdentityProviderHandler } from "../../../../../modules/identity/services/deleteIdentityProviderHandler.ts";
import { deleteIdentityProviderHeadersSchema } from "../../../../../modules/identity/schemas/deleteIdentityProviderHeadersSchema.ts";
import { deleteIdentityProviderPathSchema } from "../../../../../modules/identity/schemas/deleteIdentityProviderPathSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteIdentityProvider",
    tags: ["identity-providers"],
    summary: "Delete an identity provider",
    description:
      "Deletes the provider with its client secret. Needs `platform.manage_identity_providers` (403). While the organization enforces single sign-on, deleting its last active provider is 409 `identity_provider_required`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_identity_providers",
    "x-fundus-events": ["platform.identity_provider.deleted"],
  },
});

/** `DELETE /identity-providers/{id}`: Delete an identity provider. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteIdentityProvider",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteIdentityProviderPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteIdentityProviderHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await deleteIdentityProviderHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
