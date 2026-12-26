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
import { listUserPermissionsHandler } from "../../../../../../../../modules/directory/services/listUserPermissionsHandler.ts";
import { listUserPermissionsPathSchema } from "../../../../../../../../modules/directory/schemas/listUserPermissionsPathSchema.ts";
import { listUserPermissionsQuerySchema } from "../../../../../../../../modules/directory/schemas/listUserPermissionsQuerySchema.ts";
import { permissionLinkageListDocumentSchema } from "../../../../../../../../schemas/permissionLinkageListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUserPermissions",
    tags: ["users"],
    summary: "List the permissions given directly to a user (linkage)",
    description:
      "Direct assignments only; teams carry `meta.shouldIncludeSubteams`. Effective permissions: `include=effectivePermissions` on the user.",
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
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: permissionLinkageListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, listUserPermissionsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listUserPermissionsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listUserPermissionsHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
