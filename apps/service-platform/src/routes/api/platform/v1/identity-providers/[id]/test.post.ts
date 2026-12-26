import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { testIdentityProviderHandler } from "../../../../../../modules/identity/services/testIdentityProviderHandler.ts";
import { identityProviderTestsDocumentSchema } from "../../../../../../modules/identity/schemas/identityProviderTestsDocumentSchema.ts";
import { testIdentityProviderPathSchema } from "../../../../../../modules/identity/schemas/testIdentityProviderPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "testIdentityProvider",
    tags: ["identity-providers"],
    summary: "Test an identity provider",
    description:
      "Fetches the provider's discovery document and key set through the way out, as a sign-in does, and checks that the document names the configured issuer exactly and usable endpoints, and that the key set holds a public key that can verify an ID token. Works for active and disabled providers. Starts no sign-in and stores nothing, so the answer is `200` with every check, also when one failed; a failed check has a `reason` (`unreachable`, `invalid_document`, `issuer_mismatch`, `missing_endpoints`, `unusable_endpoints`, `invalid_key_set`, `no_signing_keys`, or `not_checked` when a check it needs failed). Needs `platform.manage_identity_providers` (403); a provider of another organization is 404. In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/IdentityProviderTestsDocument" },
          },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "platform.manage_identity_providers",
  },
});

/** `POST /identity-providers/{id}/test`: Test an identity provider. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "testIdentityProvider",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: identityProviderTestsDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, testIdentityProviderPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await testIdentityProviderHandler(context.value, { path: path.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
