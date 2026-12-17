import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import { listTeamRolesHandler } from "../../../../../../../../modules/directory/handlers/listTeamRolesHandler.ts";
import { listTeamRolesPathSchema } from "../../../../../../../../modules/directory/schemas/listTeamRolesPathSchema.ts";
import { listTeamRolesQuerySchema } from "../../../../../../../../modules/directory/schemas/listTeamRolesQuerySchema.ts";
import { roleLinkageListDocumentSchema } from "../../../../../../../../modules/directory/schemas/roleLinkageListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listTeamRoles",
    tags: ["teams"],
    summary: "List the roles of a team (linkage)",
    description: "Direct assignments of the team, each with `meta.includeSubteams`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RoleLinkageListDocument" } },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_access",
  },
});

/** `GET /organization/teams/{id}/relationships/roles`: List the roles of a team (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listTeamRoles",
      security: [["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: roleLinkageListDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listTeamRolesPathSchema);
    const query = await readValidatedQuery(event, { schema: listTeamRolesQuerySchema });
    return listTeamRolesHandler(readRequestContext(event), { path, query });
  },
});
