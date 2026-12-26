import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { listTenantsHandler } from "../../../../../modules/tenancy/services/listTenantsHandler.ts";
import { listTenantsQuerySchema } from "../../../../../modules/tenancy/schemas/listTenantsQuerySchema.ts";
import { tenantsListDocumentSchema } from "../../../../../modules/tenancy/schemas/tenantsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listTenants",
    tags: ["operator"],
    summary: "List tenants",
    servers: [
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[status]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[slug]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[isDemo]",
        in: "query",
        schema: { type: "boolean" },
        description: "`true`: only demos; `false`: only the other tenants.",
      },
      { name: "filter[search]", in: "query", schema: { type: "string", minLength: 2 } },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `name`, `createdAt`.",
      },
      { name: "fields[tenants]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "operator",
  },
});

/** `GET /tenants`: List tenants. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listTenants",
      security: [["productJwt"]],
      permission: "operator",
    }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: tenantsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listTenantsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listTenantsHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
