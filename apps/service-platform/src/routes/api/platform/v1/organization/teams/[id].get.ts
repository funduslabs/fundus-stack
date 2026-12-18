import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { getTeamHandler } from "../../../../../../modules/directory/services/getTeamHandler.ts";
import { getTeamPathSchema } from "../../../../../../modules/directory/schemas/getTeamPathSchema.ts";
import { getTeamQuerySchema } from "../../../../../../modules/directory/schemas/getTeamQuerySchema.ts";
import { teamsDocumentSchema } from "../../../../../../modules/directory/schemas/teamsDocumentSchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getTeam",
    tags: ["teams"],
    summary: "Get a team",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      {
        name: "include",
        in: "query",
        schema: { type: "string" },
        description: "Relationships: `members`, `parent`, `subteams`, `roles`, `permissions`.",
      },
      { name: "fields[teams]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TeamsDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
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

/** `GET /organization/teams/{id}`: Get a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getTeam",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: teamsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getTeamPathSchema);
    const query = await readValidatedQuery(event, { schema: getTeamQuerySchema });
    return getTeamHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});
