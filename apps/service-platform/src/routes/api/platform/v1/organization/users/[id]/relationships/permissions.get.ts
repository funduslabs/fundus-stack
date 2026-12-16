import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  listUserPermissionsHandler,
  listUserPermissionsPathSchema,
} from "../../../../../../../../modules/directory/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";
import { permissionLinkageDocumentSchema } from "../../../../../../../../shared/schemas/permissionLinkageDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUserPermissions",
    tags: ["users"],
    summary: "List the permissions given directly to a user (linkage)",
    description:
      "Direct assignments only; teams carry `meta.includeSubteams`. Effective permissions: `include=effectivePermissions` on the user.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/PermissionLinkageDocument" } },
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

/** `GET /organization/users/{id}/relationships/permissions`: List the permissions given directly to a user (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUserPermissions",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: permissionLinkageDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listUserPermissionsPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return listUserPermissionsHandler(readRequestContext(event), { path });
  },
});
