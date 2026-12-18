import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { removeTeamPermissionsHandler } from "../../../../../../../../modules/directory/services/removeTeamPermissionsHandler.ts";
import { removeTeamPermissionsPathSchema } from "../../../../../../../../modules/directory/schemas/removeTeamPermissionsPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { permissionLinkageDocumentSchema } from "../../../../../../../../schemas/permissionLinkageDocumentSchema.ts";
import { accessOperations } from "../../../../../../../../modules/access/services/accessOperations.ts";
import { orThrowHttpError } from "../../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "removeTeamPermissions",
    tags: ["teams"],
    summary: "Take permissions from a team",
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

/** `DELETE /organization/teams/{id}/relationships/permissions`: Take permissions from a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "removeTeamPermissions",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, removeTeamPermissionsPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: permissionLinkageDocumentSchema,
    });
    return removeTeamPermissionsHandler(orThrowHttpError(readRequestContext(event)), {
      path,
      body,
      access: accessOperations,
    });
  },
});
