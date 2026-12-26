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
import { listUserRolesHandler } from "../../../../../../../../modules/directory/services/listUserRolesHandler.ts";
import { listUserRolesPathSchema } from "../../../../../../../../modules/directory/schemas/listUserRolesPathSchema.ts";
import { listUserRolesQuerySchema } from "../../../../../../../../modules/directory/schemas/listUserRolesQuerySchema.ts";
import { roleLinkageListDocumentSchema } from "../../../../../../../../modules/directory/schemas/roleLinkageListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUserRoles",
    tags: ["users"],
    summary: "List the roles of a user (linkage)",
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

/** `GET /organization/users/{id}/relationships/roles`: List the roles of a user (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUserRoles",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: roleLinkageListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, listUserRolesPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listUserRolesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listUserRolesHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
