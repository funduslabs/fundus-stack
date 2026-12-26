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
import { addServiceAccountRolesHandler } from "../../../../../../../../modules/directory/services/addServiceAccountRolesHandler.ts";
import { addServiceAccountRolesPathSchema } from "../../../../../../../../modules/directory/schemas/addServiceAccountRolesPathSchema.ts";
import { roleLinkageDocumentSchema } from "../../../../../../../../modules/directory/schemas/roleLinkageDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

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
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, addServiceAccountRolesPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: roleLinkageDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await addServiceAccountRolesHandler(context.value, {
      path: path.value,
      body: body.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
