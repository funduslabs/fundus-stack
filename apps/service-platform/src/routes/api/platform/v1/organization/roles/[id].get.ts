import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { getRoleHandler } from "../../../../../../modules/access/handlers/getRoleHandler.ts";
import { getRolePathSchema } from "../../../../../../modules/access/schemas/getRolePathSchema.ts";
import { getRoleQuerySchema } from "../../../../../../modules/access/schemas/getRoleQuerySchema.ts";
import { rolesDocumentSchema } from "../../../../../../modules/access/schemas/rolesDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getRole",
    tags: ["access"],
    summary: "Get a role",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      {
        name: "include",
        in: "query",
        schema: { type: "string" },
        description: "Relationships: `permissions`.",
      },
      { name: "fields[roles]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RolesDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_access",
  },
});

/** `GET /organization/roles/{id}`: Get a role. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getRole",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: rolesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getRolePathSchema);
    const query = await readValidatedQuery(event, { schema: getRoleQuerySchema });
    return getRoleHandler(readRequestContext(event), { path, query });
  },
});
