import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { rolesDocumentSchema } from "../../../../../../modules/access/schemas/rolesDocumentSchema.ts";
import { rolesUpdateDocumentSchema } from "../../../../../../modules/access/schemas/rolesUpdateDocumentSchema.ts";
import { updateRoleHandler } from "../../../../../../modules/access/services/updateRoleHandler.ts";
import { updateRoleHeadersSchema } from "../../../../../../modules/access/schemas/updateRoleHeadersSchema.ts";
import { updateRolePathSchema } from "../../../../../../modules/access/schemas/updateRolePathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateRole",
    tags: ["access"],
    summary: "Update a role",
    description:
      "`relationships.permissions` replaces the role's whole set, and the change applies to every assignee at once. The caller must hold every permission it adds or removes (403 `permission_not_held`). `owner` cannot be changed; `admin` and `member` keep their name (409 `built_in_role`).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RolesUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RolesDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.role.updated"],
  },
});

/** `PATCH /organization/roles/{id}`: Update a role. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateRole",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: rolesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateRolePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateRoleHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: rolesUpdateDocumentSchema,
    });
    return updateRoleHandler(orThrowHttpError(readRequestContext(event)), { path, headers, body });
  },
});
