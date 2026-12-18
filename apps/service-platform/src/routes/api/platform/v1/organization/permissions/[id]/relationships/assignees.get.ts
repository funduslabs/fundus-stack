import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { assigneeLinkageDocumentSchema } from "../../../../../../../../modules/access/schemas/assigneeLinkageDocumentSchema.ts";
import { listPermissionAssigneesHandler } from "../../../../../../../../modules/access/services/listPermissionAssigneesHandler.ts";
import { listPermissionAssigneesPathSchema } from "../../../../../../../../modules/access/schemas/listPermissionAssigneesPathSchema.ts";
import { listPermissionAssigneesQuerySchema } from "../../../../../../../../modules/access/schemas/listPermissionAssigneesQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listPermissionAssignees",
    tags: ["access"],
    summary: "List who holds a permission directly (linkage)",
    description:
      "Direct assignments only, not through roles. Whether a principal holds the permission at all is `POST /authz/evaluations` with `resource: tenant:<tenantId>` and the permission id.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "id", in: "path", required: true, schema: { $ref: "#/components/schemas/PermissionId" } },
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

/** `GET /organization/permissions/{id}/relationships/assignees`: List who holds a permission directly (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listPermissionAssignees",
      security: [["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: assigneeLinkageDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listPermissionAssigneesPathSchema);
    const query = await readValidatedQuery(event, { schema: listPermissionAssigneesQuerySchema });
    return listPermissionAssigneesHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});
