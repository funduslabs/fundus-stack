import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { deleteServiceAccountRolesHandler } from "../../../../../../../../modules/directory/services/deleteServiceAccountRolesHandler.ts";
import { deleteServiceAccountRolesPathSchema } from "../../../../../../../../modules/directory/schemas/deleteServiceAccountRolesPathSchema.ts";
import { roleLinkageDocumentSchema } from "../../../../../../../../modules/directory/schemas/roleLinkageDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteServiceAccountRoles",
    tags: ["service-accounts"],
    summary: "Take roles from a service account",
    description:
      "Removes the roles; permissions the subject holds another way stay. Taking `owner` from a service account never leaves the organization without an owner, since only users count as its owners.",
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
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.role.unassigned"],
  },
});

/** `DELETE /organization/service-accounts/{id}/relationships/roles`: Take roles from a service account. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteServiceAccountRoles",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, deleteServiceAccountRolesPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: roleLinkageDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await deleteServiceAccountRolesHandler(context.value, {
      path: path.value,
      body: body.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
