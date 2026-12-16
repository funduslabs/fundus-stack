import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  revokeServiceAccountCredentialHandler,
  revokeServiceAccountCredentialPathSchema,
} from "../../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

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
    ],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_service_accounts",
    "x-fundus-events": ["platform.service_account_credential.revoked"],
  },
});

/** `DELETE /organization/service-accounts/{id}/credentials/{credentialId}`: Revoke a client secret or public key. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "revokeServiceAccountCredential",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, revokeServiceAccountCredentialPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return revokeServiceAccountCredentialHandler(readRequestContext(event), { path });
  },
});
