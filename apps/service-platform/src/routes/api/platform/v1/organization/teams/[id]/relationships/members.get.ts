import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { listTeamMembersHandler } from "../../../../../../../../modules/directory/services/listTeamMembersHandler.ts";
import { listTeamMembersPathSchema } from "../../../../../../../../modules/directory/schemas/listTeamMembersPathSchema.ts";
import { listTeamMembersQuerySchema } from "../../../../../../../../modules/directory/schemas/listTeamMembersQuerySchema.ts";
import { toManySchema } from "../../../../../../../../schemas/toManySchema.ts";
import { orThrowHttpError } from "../../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listTeamMembers",
    tags: ["teams"],
    summary: "List team members (linkage)",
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
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ToMany" } } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/teams/{id}/relationships/members`: List team members (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listTeamMembers",
      security: [["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: toManySchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listTeamMembersPathSchema);
    const query = await readValidatedQuery(event, { schema: listTeamMembersQuerySchema });
    return listTeamMembersHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});
