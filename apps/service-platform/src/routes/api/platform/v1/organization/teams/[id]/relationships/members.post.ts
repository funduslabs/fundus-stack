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
import { addTeamMembersHandler } from "../../../../../../../../modules/directory/services/addTeamMembersHandler.ts";
import { addTeamMembersPathSchema } from "../../../../../../../../modules/directory/schemas/addTeamMembersPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { toManySchema } from "../../../../../../../../schemas/toManySchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "addTeamMembers",
    tags: ["teams"],
    summary: "Add users or service accounts to a team",
    description:
      "The caller must hold every permission the team confers on its members (its own roles and permissions and those of the teams above it given with `shouldIncludeSubteams`), and be an owner if that includes the owner role: 403 `permission_not_held` (no escalation). Members that are not users or service accounts of the organization are 422; members already in the team stay. Emits one `platform.team.member_added` per new member. Teams with `managedBy` set get their user members from their connector; connectors and the 409 `managed_externally` they bring are not part of v1 yet.",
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
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_teams",
    "x-fundus-events": ["platform.team.member_added"],
  },
});

/** `POST /organization/teams/{id}/relationships/members`: Add users or service accounts to a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "addTeamMembers",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, addTeamMembersPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: toManySchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await addTeamMembersHandler(context.value, {
      path: path.value,
      body: body.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
