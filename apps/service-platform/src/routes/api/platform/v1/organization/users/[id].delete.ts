import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { deleteUserHandler } from "../../../../../../modules/directory/services/deleteUserHandler.ts";
import { deleteUserHeadersSchema } from "../../../../../../modules/directory/schemas/deleteUserHeadersSchema.ts";
import { deleteUserPathSchema } from "../../../../../../modules/directory/schemas/deleteUserPathSchema.ts";
import { eraseUserIdentityData } from "../../../../../../modules/identity/services/eraseUserIdentityData.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteUser",
    tags: ["users"],
    summary: "Delete a user (GDPR erasure)",
    description:
      "Pseudonymises the user: its address, name and `externalId` are replaced, in the account and in its invitations, its authenticator apps, recovery codes and sign-ins are deleted, sessions and tokens lose their personal data, its roles, permissions, team memberships, sessions and tokens end, and it is no longer found. Service accounts it owns are neither deleted nor suspended: they pass to the longest-standing active owner of the organization and keep working (`platform.service_account.updated`, whose `changed` names `owner`). Products must handle `platform.user.deleted`. The last active owner cannot be deleted (409 `last_owner`), nor the last active break-glass user while the organization enforces single sign-on (409 `break_glass_user_required`). A user with `managedBy` set is deleted by its connector only (409 `managed_externally`); release it with `managedBy: null` first.",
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
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, deleteUserPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteUserHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await deleteUserHandler(
      context.value,
      { path: path.value, headers: headers.value, access: ACCESS_OPERATIONS },
      eraseUserIdentityData,
    );
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
