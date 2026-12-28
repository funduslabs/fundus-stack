import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { ACCESS_OPERATIONS } from "../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";
import { listTeamsHandler } from "../../../../../../modules/directory/services/listTeamsHandler.ts";
import { listTeamsQuerySchema } from "../../../../../../modules/directory/schemas/listTeamsQuerySchema.ts";
import { teamsListDocumentSchema } from "../../../../../../modules/directory/schemas/teamsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listTeams",
    tags: ["teams"],
    summary: "List teams",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      { $ref: "#/components/parameters/PageTotal" },
      {
        name: "filter[id]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      { name: "filter[search]", in: "query", schema: { type: "string", minLength: 2 } },
      {
        name: "filter[nameOrMember]",
        in: "query",
        schema: { type: "string", minLength: 2 },
        description:
          "Teams whose name contains the text, or that have a direct member (user or service account) whose name or email does.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `name`, `createdAt`.",
      },
      {
        name: "filter[parent]",
        in: "query",
        schema: { type: "string" },
        description: "Subteams of these teams (comma-separated ids); `null` for top-level teams.",
      },
      {
        name: "filter[externalId]",
        in: "query",
        schema: { type: "string" },
        description: "Exact match, comma-separated values match any (SCIM groups).",
      },
      {
        name: "filter[managedBy]",
        in: "query",
        schema: { type: "string" },
        description: "Connector ids, comma-separated; `null` for teams managed in the platform.",
      },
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
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TeamsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/teams`: List teams. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listTeams",
      security: [["productJwt"]],
    }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: teamsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listTeamsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listTeamsHandler(context.value, { query: query.value, access: ACCESS_OPERATIONS });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
