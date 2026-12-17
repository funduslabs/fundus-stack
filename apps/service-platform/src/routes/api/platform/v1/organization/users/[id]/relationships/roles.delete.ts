import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import { removeUserRolesHandler } from "../../../../../../../../modules/directory/handlers/removeUserRolesHandler.ts";
import { removeUserRolesPathSchema } from "../../../../../../../../modules/directory/schemas/removeUserRolesPathSchema.ts";
import { roleLinkageDocumentSchema } from "../../../../../../../../modules/directory/schemas/roleLinkageDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";
import { accessOperations } from "../../../../../../../../modules/access/services/accessOperations.ts";

defineRouteMeta({
  openAPI: {
    operationId: "removeUserRoles",
    tags: ["users"],
    summary: "Take roles from a user",
    description:
      "Removes the roles; permissions the subject holds another way stay. The last owner cannot be removed (409 `last_owner`).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RoleLinkageDocument" } },
      },
    },
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.role.unassigned"],
  },
});

/** `DELETE /organization/users/{id}/relationships/roles`: Take roles from a user. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "removeUserRoles",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, removeUserRolesPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: roleLinkageDocumentSchema,
    });
    return removeUserRolesHandler(readRequestContext(event), { path, body, access: accessOperations });
  },
});
