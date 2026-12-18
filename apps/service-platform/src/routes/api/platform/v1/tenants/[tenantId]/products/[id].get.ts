import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { getTenantProductQuerySchema } from "../../../../../../../modules/registry/schemas/getTenantProductQuerySchema.ts";
import { tenantProductPathSchema } from "../../../../../../../modules/registry/schemas/tenantProductPathSchema.ts";
import { tenantProductsDocumentSchema } from "../../../../../../../modules/registry/schemas/tenantProductsDocumentSchema.ts";
import { getTenantProductHandler } from "../../../../../../../modules/registry/services/getTenantProductHandler.ts";
import { readTenant } from "../../../../../../../modules/tenancy/services/readTenant.ts";
import { orThrowHttpError } from "../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getTenantProduct",
    tags: ["operator"],
    summary: "Get a product of a tenant",
    description:
      "One product or enterprise extension with whether it is enabled for the tenant. For an enabled one `activeUsers` is the number of active users of the tenant who hold `<slug>.use`, never their names. The `ETag` is the one `PATCH` needs.",
    servers: [
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [
      { name: "tenantId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { name: "id", in: "path", required: true, schema: { type: "string" }, description: "Product slug." },
      { name: "fields[products]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantProductsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "operator",
  },
});

/** `GET /tenants/{tenantId}/products/{id}`: Get a product of a tenant. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getTenantProduct",
      security: [["productJwt"]],
      permission: "operator",
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: tenantProductsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, tenantProductPathSchema);
    const query = await readValidatedQuery(event, { schema: getTenantProductQuerySchema });
    const context = orThrowHttpError(readRequestContext(event));
    await readTenant(context, { tenantId: path.tenantId });
    return getTenantProductHandler(context, { path, query });
  },
});
