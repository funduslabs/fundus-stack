import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  listPermissionsHandler,
  listPermissionsQuerySchema,
  permissionsListDocumentSchema,
} from "../../../../../../modules/access/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listPermissions",
    tags: ["access"],
    summary: "List the permissions that can be given",
    description:
      "The catalogue of tenant-wide permissions: the platform's own, and for every configured product `<slug>.use` plus the permissions its manifest declares. Permissions are booleans and additive; there are no denials.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[namespace]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any: `platform` or a product slug (`mcp-gateway`).",
      },
      {
        name: "filter[product]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated product slugs.",
      },
      { name: "include", in: "query", schema: { type: "string" }, description: "Relationships: `product`." },
      { name: "fields[permissions]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/PermissionsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/permissions`: List the permissions that can be given. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listPermissions",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: permissionsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listPermissionsQuerySchema });
    return listPermissionsHandler(readRequestContext(event), { query });
  },
});
