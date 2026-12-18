import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { getPermissionHandler } from "../../../../../../modules/access/services/getPermissionHandler.ts";
import { getPermissionPathSchema } from "../../../../../../modules/access/schemas/getPermissionPathSchema.ts";
import { getPermissionQuerySchema } from "../../../../../../modules/access/schemas/getPermissionQuerySchema.ts";
import { permissionsDocumentSchema } from "../../../../../../modules/access/schemas/permissionsDocumentSchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getPermission",
    tags: ["access"],
    summary: "Get a permission",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "id", in: "path", required: true, schema: { $ref: "#/components/schemas/PermissionId" } },
      { name: "include", in: "query", schema: { type: "string" }, description: "Relationships: `product`." },
      { name: "fields[permissions]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/PermissionsDocument" } },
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

/** `GET /organization/permissions/{id}`: Get a permission. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getPermission",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: permissionsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getPermissionPathSchema);
    const query = await readValidatedQuery(event, { schema: getPermissionQuerySchema });
    return getPermissionHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});
