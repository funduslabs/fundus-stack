import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { listTenantProductsPathSchema } from "../../../../../../../modules/registry/schemas/listTenantProductsPathSchema.ts";
import { listTenantProductsQuerySchema } from "../../../../../../../modules/registry/schemas/listTenantProductsQuerySchema.ts";
import { tenantProductsListDocumentSchema } from "../../../../../../../modules/registry/schemas/tenantProductsListDocumentSchema.ts";
import { listTenantProductsHandler } from "../../../../../../../modules/registry/services/listTenantProductsHandler.ts";
import { readTenant } from "../../../../../../../modules/tenancy/services/readTenant.ts";
import { orThrowHttpError } from "../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listTenantProducts",
    tags: ["operator"],
    summary: "List the products and extensions of a tenant",
    description:
      "Every product and enterprise extension configured in fundus.config.yaml with whether it is enabled for the tenant and since when. For each enabled one `activeUsers` is the number of active users of the tenant who hold `<slug>.use`, never their names; it counts who may use the product, not who did.",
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
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[enabled]",
        in: "query",
        schema: {
          type: "boolean",
          description:
            "Only products that are enabled for the tenant (or, `false`, only those that are not).",
        },
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `name`.",
      },
      { name: "fields[products]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantProductsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "operator",
  },
});

/** `GET /tenants/{tenantId}/products`: List the products and extensions of a tenant. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listTenantProducts",
      security: [["productJwt"]],
      permission: "operator",
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: tenantProductsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listTenantProductsPathSchema);
    const query = await readValidatedQuery(event, { schema: listTenantProductsQuerySchema });
    const context = orThrowHttpError(readRequestContext(event));
    await readTenant(context, { tenantId: path.tenantId });
    return listTenantProductsHandler(context, { path, query });
  },
});
