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
import { listServiceAccountRolesHandler } from "../../../../../../../../modules/directory/services/listServiceAccountRolesHandler.ts";
import { listServiceAccountRolesPathSchema } from "../../../../../../../../modules/directory/schemas/listServiceAccountRolesPathSchema.ts";
import { listServiceAccountRolesQuerySchema } from "../../../../../../../../modules/directory/schemas/listServiceAccountRolesQuerySchema.ts";
import { roleLinkageListDocumentSchema } from "../../../../../../../../modules/directory/schemas/roleLinkageListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listServiceAccountRoles",
    tags: ["service-accounts"],
    summary: "List the roles of a service account (linkage)",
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
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: roleLinkageListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, listServiceAccountRolesPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listServiceAccountRolesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listServiceAccountRolesHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
