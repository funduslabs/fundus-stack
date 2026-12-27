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
import { deleteTeamHandler } from "../../../../../../modules/directory/services/deleteTeamHandler.ts";
import { deleteTeamHeadersSchema } from "../../../../../../modules/directory/schemas/deleteTeamHeadersSchema.ts";
import { deleteTeamPathSchema } from "../../../../../../modules/directory/schemas/deleteTeamPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteTeam",
    tags: ["teams"],
    summary: "Delete a team",
    description:
      "A team with subteams cannot be deleted (409 `team_has_subteams`), nor a team with `managedBy` set (409 `managed_externally`; its connector deletes it). Deleting removes its roles and permissions from its members.",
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
    "x-fundus-permission": "platform.manage_teams",
    "x-fundus-events": ["platform.team.deleted"],
  },
});

/** `DELETE /organization/teams/{id}`: Delete a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteTeam",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, deleteTeamPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteTeamHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await deleteTeamHandler(context.value, {
      path: path.value,
      headers: headers.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
