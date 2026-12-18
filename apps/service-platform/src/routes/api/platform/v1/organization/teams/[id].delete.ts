import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { deleteTeamHandler } from "../../../../../../modules/directory/services/deleteTeamHandler.ts";
import { deleteTeamHeadersSchema } from "../../../../../../modules/directory/schemas/deleteTeamHeadersSchema.ts";
import { deleteTeamPathSchema } from "../../../../../../modules/directory/schemas/deleteTeamPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { accessOperations } from "../../../../../../modules/access/services/accessOperations.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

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
    const path = await readValidatedPath(event, deleteTeamPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, deleteTeamHeadersSchema);
    return deleteTeamHandler(orThrowHttpError(readRequestContext(event)), {
      path,
      headers,
      access: accessOperations,
    });
  },
});
