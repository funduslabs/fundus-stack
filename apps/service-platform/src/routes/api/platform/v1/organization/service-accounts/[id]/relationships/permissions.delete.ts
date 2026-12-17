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
import { removeServiceAccountPermissionsHandler } from "../../../../../../../../modules/directory/handlers/removeServiceAccountPermissionsHandler.ts";
import { removeServiceAccountPermissionsPathSchema } from "../../../../../../../../modules/directory/schemas/removeServiceAccountPermissionsPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";
import { permissionLinkageDocumentSchema } from "../../../../../../../../shared/schemas/permissionLinkageDocumentSchema.ts";
import { accessOperations } from "../../../../../../../../modules/access/services/accessOperations.ts";

defineRouteMeta({
  openAPI: {
    operationId: "removeServiceAccountPermissions",
    tags: ["service-accounts"],
    summary: "Take permissions from a service account",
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

/** `DELETE /organization/service-accounts/{id}/relationships/permissions`: Take permissions from a service account. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "removeServiceAccountPermissions",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, removeServiceAccountPermissionsPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: permissionLinkageDocumentSchema,
    });
    return removeServiceAccountPermissionsHandler(readRequestContext(event), {
      path,
      body,
      access: accessOperations,
    });
  },
});
