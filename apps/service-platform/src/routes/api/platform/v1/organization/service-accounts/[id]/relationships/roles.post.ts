import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  addServiceAccountRolesHandler,
  addServiceAccountRolesPathSchema,
  roleLinkageDocumentSchema,
} from "../../../../../../../../modules/directory/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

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
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.role.assigned"],
  },
});

/** `POST /organization/service-accounts/{id}/relationships/roles`: Give roles to a service account. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "addServiceAccountRoles",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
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
    return addServiceAccountRolesHandler(readRequestContext(event), { path, body });
  },
});
