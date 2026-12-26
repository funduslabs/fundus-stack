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
import { assigneeLinkageDocumentSchema } from "../../../../../../../../modules/access/schemas/assigneeLinkageDocumentSchema.ts";
import { listRoleAssigneesHandler } from "../../../../../../../../modules/access/services/listRoleAssigneesHandler.ts";
import { listRoleAssigneesPathSchema } from "../../../../../../../../modules/access/schemas/listRoleAssigneesPathSchema.ts";
import { listRoleAssigneesQuerySchema } from "../../../../../../../../modules/access/schemas/listRoleAssigneesQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listRoleAssignees",
    tags: ["access"],
    summary: "List who holds a role directly (linkage)",
    description:
      "Users, teams (with `meta.shouldIncludeSubteams`) and service accounts the role is assigned to. Assign through the subject (`/organization/users/{id}/relationships/roles`). The built-in `member` role lists no assignees: every active user holds it.",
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
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/AssigneeLinkageDocument" } },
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

/** `GET /organization/roles/{id}/relationships/assignees`: List who holds a role directly (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listRoleAssignees",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: assigneeLinkageDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, listRoleAssigneesPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listRoleAssigneesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listRoleAssigneesHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
