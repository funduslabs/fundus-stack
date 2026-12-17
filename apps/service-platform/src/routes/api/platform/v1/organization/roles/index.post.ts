import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../http/middlewares/idempotency.ts";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { createRoleHandler } from "../../../../../../modules/access/handlers/createRoleHandler.ts";
import { createRoleHeadersSchema } from "../../../../../../modules/access/schemas/createRoleHeadersSchema.ts";
import { rolesCreateDocumentSchema } from "../../../../../../modules/access/schemas/rolesCreateDocumentSchema.ts";
import { rolesDocumentSchema } from "../../../../../../modules/access/schemas/rolesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createRole",
    tags: ["access"],
    summary: "Create a role",
    description:
      "A role is a named set of permissions. Every permission it contains must be held by the caller (403 `permission_not_held`). Names are unique in the organization (409 `role_name_taken`). Needs `platform.manage_access` (403).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RolesCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RolesDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.role.created"],
  },
});

/** `POST /organization/roles`: Create a role. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createRole",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: rolesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, createRoleHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: rolesCreateDocumentSchema,
    });
    return createRoleHandler(readRequestContext(event), { headers, body });
  },
});
