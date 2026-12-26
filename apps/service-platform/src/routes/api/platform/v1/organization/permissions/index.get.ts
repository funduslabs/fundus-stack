import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { listPermissionsHandler } from "../../../../../../modules/access/services/listPermissionsHandler.ts";
import { listPermissionsQuerySchema } from "../../../../../../modules/access/schemas/listPermissionsQuerySchema.ts";
import { permissionsListDocumentSchema } from "../../../../../../modules/access/schemas/permissionsListDocumentSchema.ts";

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
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/permissions`: List the permissions that can be given. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listPermissions",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: permissionsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listPermissionsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listPermissionsHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
