import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { deleteServiceAccountCredentialHandler } from "../../../../../../../../modules/identity/services/deleteServiceAccountCredentialHandler.ts";
import { deleteServiceAccountCredentialHeadersSchema } from "../../../../../../../../modules/identity/schemas/deleteServiceAccountCredentialHeadersSchema.ts";
import { deleteServiceAccountCredentialPathSchema } from "../../../../../../../../modules/identity/schemas/deleteServiceAccountCredentialPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteServiceAccountCredential",
    tags: ["service-accounts"],
    summary: "Revoke a client secret or public key of a service account",
    description:
      "Revokes the credential at once, with every access token it got (`platform.service_account_credential.revoked`, reason `revoked`). An unknown or revoked credential is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "serviceAccountId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/Id" },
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

/** `DELETE /organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}`: Revoke a client secret or public key. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteServiceAccountCredential",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, deleteServiceAccountCredentialPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteServiceAccountCredentialHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await deleteServiceAccountCredentialHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
