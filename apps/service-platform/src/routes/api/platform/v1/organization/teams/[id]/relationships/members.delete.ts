import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { deleteTeamMembersHandler } from "../../../../../../../../modules/directory/services/deleteTeamMembersHandler.ts";
import { deleteTeamMembersPathSchema } from "../../../../../../../../modules/directory/schemas/deleteTeamMembersPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { toManySchema } from "../../../../../../../../schemas/toManySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteTeamMembers",
    tags: ["teams"],
    summary: "Remove members from a team",
    description:
      "Members not in the team are ignored. Emits one `platform.team.member_removed` per removed member. Teams with `managedBy` set get their user members from their connector; connectors and the 409 `managed_externally` they bring are not part of v1 yet.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    requestBody: {
      required: true,
      content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ToMany" } } },
    },
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_teams",
    "x-fundus-events": ["platform.team.member_removed"],
  },
});

/** `DELETE /organization/teams/{id}/relationships/members`: Remove members from a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteTeamMembers",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, deleteTeamMembersPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: toManySchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await deleteTeamMembersHandler(context.value, { path: path.value, body: body.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
