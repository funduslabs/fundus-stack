import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { listTeamMembersHandler } from "../../../../../../../../modules/directory/services/listTeamMembersHandler.ts";
import { listTeamMembersPathSchema } from "../../../../../../../../modules/directory/schemas/listTeamMembersPathSchema.ts";
import { listTeamMembersQuerySchema } from "../../../../../../../../modules/directory/schemas/listTeamMembersQuerySchema.ts";
import { teamMemberLinkageListDocumentSchema } from "../../../../../../../../modules/directory/schemas/teamMemberLinkageListDocumentSchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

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
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/TeamMemberLinkageListDocument" },
          },
        },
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
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: teamMemberLinkageListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, listTeamMembersPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listTeamMembersQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listTeamMembersHandler(context.value, {
      path: path.value,
      query: query.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
