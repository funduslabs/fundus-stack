import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  listRolesHandler,
  listRolesQuerySchema,
  rolesListDocumentSchema,
} from "../../../../../../modules/access/index.ts";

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
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.view_access",
  },
});

/** `GET /organization/roles`: List roles. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listRoles",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: rolesListDocumentSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listRolesQuerySchema });
    return listRolesHandler(readRequestContext(event), { query });
  },
});
