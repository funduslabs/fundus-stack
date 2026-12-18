import { readValidatedHeaders } from "../../../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { revokeServiceAccountCredentialHandler } from "../../../../../../../../modules/identity/services/revokeServiceAccountCredentialHandler.ts";
import { revokeServiceAccountCredentialHeadersSchema } from "../../../../../../../../modules/identity/schemas/revokeServiceAccountCredentialHeadersSchema.ts";
import { revokeServiceAccountCredentialPathSchema } from "../../../../../../../../modules/identity/schemas/revokeServiceAccountCredentialPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revokeServiceAccountCredential",
    tags: ["service-accounts"],
    summary: "Revoke a client secret or public key of a service account",
    description:
      "Revokes the credential at once, with every access token it got (`platform.service_account_credential.revoked`, reason `revoked`). An unknown or revoked credential is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "credentialId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/IfMatchWhenSent" },
    ],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-ends-access": true,
    "x-fundus-permission": "platform.manage_service_accounts",
    "x-fundus-events": ["platform.service_account_credential.revoked"],
  },
});

/** `DELETE /organization/service-accounts/{id}/credentials/{credentialId}`: Revoke a client secret or public key. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "revokeServiceAccountCredential",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, revokeServiceAccountCredentialPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, revokeServiceAccountCredentialHeadersSchema);
    return revokeServiceAccountCredentialHandler(orThrowHttpError(readRequestContext(event)), {
      path,
      headers,
    });
  },
});
