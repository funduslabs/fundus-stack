import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { deleteRoleHandler } from "../../../../../../modules/access/services/deleteRoleHandler.ts";
import { deleteRoleHeadersSchema } from "../../../../../../modules/access/schemas/deleteRoleHeadersSchema.ts";
import { deleteRolePathSchema } from "../../../../../../modules/access/schemas/deleteRolePathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteRole",
    tags: ["access"],
    summary: "Delete a role",
    description:
      "Removes the role and all its assignments (`platform.role.unassigned` for each). Needs every permission the role contains (403 `permission_not_held`). Built-in roles cannot be deleted (409 `built_in_role`).",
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
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.role.deleted"],
  },
});

/** `DELETE /organization/roles/{id}`: Delete a role. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteRole",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteRolePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, deleteRoleHeadersSchema);
    return deleteRoleHandler(orThrowHttpError(readRequestContext(event)), { path, headers });
  },
});
