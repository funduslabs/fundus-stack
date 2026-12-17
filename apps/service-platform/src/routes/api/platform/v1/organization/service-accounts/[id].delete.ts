import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
} from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { deleteServiceAccountHandler } from "../../../../../../modules/directory/handlers/deleteServiceAccountHandler.ts";
import { deleteServiceAccountHeadersSchema } from "../../../../../../modules/directory/schemas/deleteServiceAccountHeadersSchema.ts";
import { deleteServiceAccountPathSchema } from "../../../../../../modules/directory/schemas/deleteServiceAccountPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";
import { accessOperations } from "../../../../../../modules/access/services/accessOperations.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteServiceAccount",
    tags: ["service-accounts"],
    summary: "Delete a service account and revoke its tokens",
    description:
      "Deletes the account with its roles, permissions and team memberships; its client secrets, public keys and access tokens stop working at once and are revoked (`platform.service_account_credential.revoked`, reason `service_account_deleted`). A customer service whose events the account delivered has none any more (`platform.customer_service.updated`).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_service_accounts",
    "x-fundus-events": ["platform.service_account.deleted"],
  },
});

/** `DELETE /organization/service-accounts/{id}`: Delete a service account and revoke its tokens. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteServiceAccount",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteServiceAccountPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, deleteServiceAccountHeadersSchema);
    return deleteServiceAccountHandler(readRequestContext(event), {
      path,
      headers,
      access: accessOperations,
    });
  },
});
