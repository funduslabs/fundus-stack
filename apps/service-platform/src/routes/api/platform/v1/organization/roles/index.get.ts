import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { listRolesHandler } from "../../../../../../modules/access/services/listRolesHandler.ts";
import { listRolesQuerySchema } from "../../../../../../modules/access/schemas/listRolesQuerySchema.ts";
import { rolesListDocumentSchema } from "../../../../../../modules/access/schemas/rolesListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listRoles",
    tags: ["access"],
    summary: "List roles",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[builtIn]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any: `owner`, `admin`, `member`, `none`.",
      },
      {
        name: "filter[permission]",
        in: "query",
        schema: { type: "string" },
        description: "Roles that contain any of these permission ids (comma-separated).",
      },
      { name: "filter[search]", in: "query", schema: { type: "string", minLength: 2 } },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `name`, `createdAt`.",
      },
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
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RolesListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_access",
  },
});

/** `GET /organization/roles`: List roles. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listRoles",
      security: [["productJwt"]],
    }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: rolesListDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listRolesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listRolesHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
