import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  assigneeLinkageDocumentSchema,
  listRoleAssigneesHandler,
  listRoleAssigneesPathSchema,
  listRoleAssigneesQuerySchema,
} from "../../../../../../../../modules/access/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listRoleAssignees",
    tags: ["access"],
    summary: "List who holds a role directly (linkage)",
    description:
      "Users, teams (with `meta.includeSubteams`) and service accounts the role is assigned to. Assign through the subject (`/organization/users/{id}/relationships/roles`). The built-in `member` role lists no assignees: every active user holds it.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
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
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.view_access",
  },
});

/** `GET /organization/roles/{id}/relationships/assignees`: List who holds a role directly (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listRoleAssignees",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: assigneeLinkageDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listRoleAssigneesPathSchema);
    const query = await readValidatedQuery(event, { schema: listRoleAssigneesQuerySchema });
    return listRoleAssigneesHandler(readRequestContext(event), { path, query });
  },
});
