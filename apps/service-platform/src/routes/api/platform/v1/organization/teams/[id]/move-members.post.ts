import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { moveTeamMembersHandler } from "../../../../../../../modules/directory/services/moveTeamMembersHandler.ts";
import { moveTeamMembersPathSchema } from "../../../../../../../modules/directory/schemas/moveTeamMembersPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";
import { teamsDocumentSchema } from "../../../../../../../modules/directory/schemas/teamsDocumentSchema.ts";
import { teamsMoveMembersDocumentSchema } from "../../../../../../../modules/directory/schemas/teamsMoveMembersDocumentSchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "moveMembersTeam",
    tags: ["teams"],
    summary: "Move members to another team",
    description:
      "Takes direct members out of this team and puts them into the team of `relationships.target`, all or none. The caller must hold every permission that team confers on its members (its own roles and permissions and those of the teams above it given with `shouldIncludeSubteams`), and be an owner if that includes the owner role: 403 `permission_not_held` (no escalation). A target that does not exist or is this team, and an entry that is not a direct member of this team, are 422; a member who is in the target already only leaves this team. Returns the team the members left. Emits one `platform.team.member_removed` per member and one `platform.team.member_added` per member new to the target.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TeamsMoveMembersDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TeamsDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_teams",
    "x-fundus-events": ["platform.team.member_removed", "platform.team.member_added"],
  },
});

/** `POST /organization/teams/{id}/move-members`: Move members to another team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "moveMembersTeam",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: teamsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, moveTeamMembersPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: teamsMoveMembersDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await moveTeamMembersHandler(context.value, {
      path: path.value,
      body: body.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
