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
import { addTeamRolesHandler } from "../../../../../../../../modules/directory/services/addTeamRolesHandler.ts";
import { addTeamRolesPathSchema } from "../../../../../../../../modules/directory/schemas/addTeamRolesPathSchema.ts";
import { roleLinkageDocumentSchema } from "../../../../../../../../modules/directory/schemas/roleLinkageDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "addTeamRoles",
    tags: ["teams"],
    summary: "Give roles to a team",
    description:
      "Adds roles additively (the built-in `member` is held by every active user and is 409 `built_in_role`); nothing is ever revoked by another assignment. Needs every permission the roles confer, and only owners assign `owner` (403 `permission_not_held`). `meta.shouldIncludeSubteams: true` also gives it to the members of every subteam, at any depth; without it only the team's direct members gain it. Posting a linkage that already exists updates its `meta`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RoleLinkageDocument" } },
      },
    },
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.role.assigned"],
  },
});

/** `POST /organization/teams/{id}/relationships/roles`: Give roles to a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "addTeamRoles",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, addTeamRolesPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: roleLinkageDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await addTeamRolesHandler(context.value, {
      path: path.value,
      body: body.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
