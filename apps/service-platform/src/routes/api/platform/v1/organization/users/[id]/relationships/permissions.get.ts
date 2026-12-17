import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import { listUserPermissionsHandler } from "../../../../../../../../modules/directory/handlers/listUserPermissionsHandler.ts";
import { listUserPermissionsPathSchema } from "../../../../../../../../modules/directory/schemas/listUserPermissionsPathSchema.ts";
import { listUserPermissionsQuerySchema } from "../../../../../../../../modules/directory/schemas/listUserPermissionsQuerySchema.ts";
import { permissionLinkageListDocumentSchema } from "../../../../../../../../shared/schemas/permissionLinkageListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUserPermissions",
    tags: ["users"],
    summary: "List the permissions given directly to a user (linkage)",
    description:
      "Direct assignments only; teams carry `meta.includeSubteams`. Effective permissions: `include=effectivePermissions` on the user.",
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

/** `GET /organization/users/{id}/relationships/permissions`: List the permissions given directly to a user (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUserPermissions",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: permissionLinkageListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listUserPermissionsPathSchema);
    const query = await readValidatedQuery(event, { schema: listUserPermissionsQuerySchema });
    return listUserPermissionsHandler(readRequestContext(event), { path, query });
  },
});
