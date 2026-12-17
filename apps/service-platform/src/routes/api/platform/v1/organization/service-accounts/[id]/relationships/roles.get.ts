import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  listServiceAccountRolesHandler,
  listServiceAccountRolesPathSchema,
  listServiceAccountRolesQuerySchema,
  roleLinkageListDocumentSchema,
} from "../../../../../../../../modules/directory/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listServiceAccountRoles",
    tags: ["service-accounts"],
    summary: "List the roles of a service account (linkage)",
    description:
      "Direct assignments only; teams carry `meta.includeSubteams`. Effective permissions: `include=effectivePermissions` on the service account.",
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

/** `GET /organization/service-accounts/{id}/relationships/roles`: List the roles of a service account (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listServiceAccountRoles",
      servers: ["tenantHost"],
      security: [["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: roleLinkageListDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listServiceAccountRolesPathSchema);
    const query = await readValidatedQuery(event, { schema: listServiceAccountRolesQuerySchema });
    return listServiceAccountRolesHandler(readRequestContext(event), { path, query });
  },
});
