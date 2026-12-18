import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { deleteUserHandler } from "../../../../../../modules/directory/services/deleteUserHandler.ts";
import { deleteUserHeadersSchema } from "../../../../../../modules/directory/schemas/deleteUserHeadersSchema.ts";
import { deleteUserPathSchema } from "../../../../../../modules/directory/schemas/deleteUserPathSchema.ts";
import { eraseUserIdentityData } from "../../../../../../modules/identity/services/eraseUserIdentityData.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { accessOperations } from "../../../../../../modules/access/services/accessOperations.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteUser",
    tags: ["users"],
    summary: "Delete a user (GDPR erasure)",
    description:
      "Pseudonymises the user: its address, name and `externalId` are replaced, in the account and in its invitations, its authenticator apps, recovery codes and sign-ins are deleted, sessions and tokens lose their personal data, its roles, permissions, team memberships, sessions and tokens end, and it is no longer found. Service accounts it owns follow `settings.serviceAccounts.onOwnerDeactivated`. Products must handle `platform.user.deleted`. The last active owner cannot be deleted (409 `last_owner`). A user with `managedBy` set is deleted by its connector only (409 `managed_externally`); release it with `managedBy: null` first.",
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
    "x-fundus-permission": "platform.manage_users",
    "x-fundus-events": ["platform.user.deleted"],
  },
});

/** `DELETE /organization/users/{id}`: Delete a user (GDPR erasure). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteUser",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteUserPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, deleteUserHeadersSchema);
    return deleteUserHandler(
      orThrowHttpError(readRequestContext(event)),
      { path, headers, access: accessOperations },
      eraseUserIdentityData,
    );
  },
});
