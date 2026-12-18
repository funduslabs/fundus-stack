import {
  jsonApiMediaType,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { removeUserRolesHandler } from "../../../../../../../../modules/directory/services/removeUserRolesHandler.ts";
import { removeUserRolesPathSchema } from "../../../../../../../../modules/directory/schemas/removeUserRolesPathSchema.ts";
import { roleLinkageDocumentSchema } from "../../../../../../../../modules/directory/schemas/roleLinkageDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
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
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, removeUserRolesPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: roleLinkageDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await removeUserRolesHandler(context.value, {
      path: path.value,
      body: body.value,
      access: accessOperations,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
