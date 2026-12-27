import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { listProductsHandler } from "../../../../../../modules/registry/services/listProductsHandler.ts";
import { listProductsQuerySchema } from "../../../../../../modules/registry/schemas/listProductsQuerySchema.ts";
import { productsListDocumentSchema } from "../../../../../../modules/registry/schemas/productsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listProducts",
    tags: ["products"],
    summary: "List the products of the installation",
    description:
      "Every product configured in fundus.config.yaml with whether it is enabled for the organization. The owner and the admins see all products; everybody else only the products they may use.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[isEnabled]",
        in: "query",
        schema: {
          type: "boolean",
          description:
            "Only products that are enabled for the organization (or, `false`, only those that are not).",
        },
      },
      {
        name: "filter[isUsable]",
        in: "query",
        schema: {
          type: "boolean",
          description:
            "Only enabled products whose `<slug>.use` the caller holds (or, `false`, the others); what the host loads.",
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
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ProductsListDocument" } },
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

/** `GET /organization/products`: List the products of the installation. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listProducts",
      security: [["productJwt"]],
    }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: productsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listProductsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listProductsHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
