import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { addServiceAccountRolesHandler } from "../../../../../../../../modules/directory/services/addServiceAccountRolesHandler.ts";
import { addServiceAccountRolesPathSchema } from "../../../../../../../../modules/directory/schemas/addServiceAccountRolesPathSchema.ts";
import { roleLinkageDocumentSchema } from "../../../../../../../../modules/directory/schemas/roleLinkageDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { accessOperations } from "../../../../../../../../modules/access/services/accessOperations.ts";
import { orThrowHttpError } from "../../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "addServiceAccountRoles",
    tags: ["service-accounts"],
    summary: "Give roles to a service account",
    description:
      "Adds roles additively; nothing is ever revoked by another assignment. Needs every permission the roles confer, and only owners assign `owner` (403 `permission_not_held`).",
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
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.role.assigned"],
  },
});

/** `POST /organization/service-accounts/{id}/relationships/roles`: Give roles to a service account. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "addServiceAccountRoles",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, addServiceAccountRolesPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: roleLinkageDocumentSchema,
    });
    return addServiceAccountRolesHandler(orThrowHttpError(readRequestContext(event)), {
      path,
      body,
      access: accessOperations,
    });
  },
});
