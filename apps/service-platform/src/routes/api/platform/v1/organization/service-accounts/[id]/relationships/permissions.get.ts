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
import { listServiceAccountPermissionsHandler } from "../../../../../../../../modules/directory/services/listServiceAccountPermissionsHandler.ts";
import { listServiceAccountPermissionsPathSchema } from "../../../../../../../../modules/directory/schemas/listServiceAccountPermissionsPathSchema.ts";
import { listServiceAccountPermissionsQuerySchema } from "../../../../../../../../modules/directory/schemas/listServiceAccountPermissionsQuerySchema.ts";
import { permissionLinkageListDocumentSchema } from "../../../../../../../../schemas/permissionLinkageListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listServiceAccountPermissions",
    tags: ["service-accounts"],
    summary: "List the permissions given directly to a service account (linkage)",
    description:
      "Direct assignments only; teams carry `meta.shouldIncludeSubteams`. Effective permissions: `include=effectivePermissions` on the service account.",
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
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: permissionLinkageListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, listServiceAccountPermissionsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listServiceAccountPermissionsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listServiceAccountPermissionsHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
