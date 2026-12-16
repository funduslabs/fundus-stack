import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  addTeamRolesHandler,
  addTeamRolesPathSchema,
  roleLinkageDocumentSchema,
} from "../../../../../../../../modules/directory/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "addTeamRoles",
    tags: ["teams"],
    summary: "Give roles to a team",
    description:
      "Adds roles additively (the built-in `member` is held by every active user and is 409 `built_in_role`); nothing is ever revoked by another assignment. Needs every permission the roles confer, and only owners assign `owner` (403 `permission_not_held`). `meta.includeSubteams: true` also gives it to the members of every subteam, at any depth; without it only the team's direct members gain it. Posting a linkage that already exists updates its `meta`.",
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
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.role.assigned"],
  },
});

/** `POST /organization/teams/{id}/relationships/roles`: Give roles to a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "addTeamRoles",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, addTeamRolesPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: roleLinkageDocumentSchema,
    });
    return addTeamRolesHandler(readRequestContext(event), { path, body });
  },
});
