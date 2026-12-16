import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  listUserRolesHandler,
  listUserRolesPathSchema,
  roleLinkageDocumentSchema,
} from "../../../../../../../../modules/directory/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUserRoles",
    tags: ["users"],
    summary: "List the roles of a user (linkage)",
    description:
      "Direct assignments only; teams carry `meta.includeSubteams`. Effective permissions: `include=effectivePermissions` on the user.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RoleLinkageDocument" } },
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

/** `GET /organization/users/{id}/relationships/roles`: List the roles of a user (linkage). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUserRoles",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: roleLinkageDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listUserRolesPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return listUserRolesHandler(readRequestContext(event), { path });
  },
});
