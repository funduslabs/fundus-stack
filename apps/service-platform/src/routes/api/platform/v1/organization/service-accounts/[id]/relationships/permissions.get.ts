import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import { listServiceAccountPermissionsHandler } from "../../../../../../../../modules/directory/handlers/listServiceAccountPermissionsHandler.ts";
import { listServiceAccountPermissionsPathSchema } from "../../../../../../../../modules/directory/schemas/listServiceAccountPermissionsPathSchema.ts";
import { listServiceAccountPermissionsQuerySchema } from "../../../../../../../../modules/directory/schemas/listServiceAccountPermissionsQuerySchema.ts";
import { permissionLinkageListDocumentSchema } from "../../../../../../../../shared/schemas/permissionLinkageListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listServiceAccountPermissions",
    tags: ["service-accounts"],
    summary: "List the permissions given directly to a service account (linkage)",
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
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/PermissionLinkageListDocument" },
          },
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

/** `GET /organization/service-accounts/{id}/relationships/permissions`: List the permissions given directly to a service account (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listServiceAccountPermissions",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: permissionLinkageListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listServiceAccountPermissionsPathSchema);
    const query = await readValidatedQuery(event, { schema: listServiceAccountPermissionsQuerySchema });
    return listServiceAccountPermissionsHandler(readRequestContext(event), { path, query });
  },
});
