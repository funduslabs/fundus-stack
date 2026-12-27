import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { listTenantProductDeletionsHandler } from "../../../../../modules/tenancy/services/listTenantProductDeletionsHandler.ts";
import { listTenantProductDeletionsQuerySchema } from "../../../../../modules/tenancy/schemas/listTenantProductDeletionsQuerySchema.ts";
import { tenantProductDeletionsListDocumentSchema } from "../../../../../modules/tenancy/schemas/tenantProductDeletionsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listTenantProductDeletions",
    tags: ["operator"],
    summary: "List the data of disabled products that waits to be deleted, across all tenants",
    description:
      "Every disabled product of every tenant whose data is not deleted yet, the longest disabled first: the tenant, the product, when it was disabled, from when the final deletion can start and, once it started, which services have not confirmed it. The operators' console lists every pending deletion in one place with it; the weekly reminder lists the same. A product enabled again, or whose data is deleted, is no longer listed. The `self` link of each is the product of the tenant, where an operator starts the final deletion.",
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
      { name: "fields[tenant-product-deletions]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/TenantProductDeletionsListDocument" },
          },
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

/** `GET /tenant-product-deletions`: List the data of disabled products that waits to be deleted. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listTenantProductDeletions",
      security: [["productJwt"]],
      permission: "operator",
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: tenantProductDeletionsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listTenantProductDeletionsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listTenantProductDeletionsHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
