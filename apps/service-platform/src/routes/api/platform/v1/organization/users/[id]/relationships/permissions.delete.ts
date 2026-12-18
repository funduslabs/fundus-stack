import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { removeUserPermissionsHandler } from "../../../../../../../../modules/directory/services/removeUserPermissionsHandler.ts";
import { removeUserPermissionsPathSchema } from "../../../../../../../../modules/directory/schemas/removeUserPermissionsPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { permissionLinkageDocumentSchema } from "../../../../../../../../schemas/permissionLinkageDocumentSchema.ts";
import { accessOperations } from "../../../../../../../../modules/access/services/accessOperations.ts";
import { orThrowHttpError } from "../../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "removeUserPermissions",
    tags: ["users"],
    summary: "Take permissions from a user",
    description: "Removes the permissions; permissions the subject holds another way stay.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/PermissionLinkageDocument" } },
      },
    },
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.permission.unassigned"],
  },
});

/** `DELETE /organization/users/{id}/relationships/permissions`: Take permissions from a user. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "removeUserPermissions",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, removeUserPermissionsPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: permissionLinkageDocumentSchema,
    });
    return removeUserPermissionsHandler(orThrowHttpError(readRequestContext(event)), {
      path,
      body,
      access: accessOperations,
    });
  },
});
