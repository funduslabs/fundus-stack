import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { getProductHandler } from "../../../../../../modules/registry/handlers/getProductHandler.ts";
import { getProductPathSchema } from "../../../../../../modules/registry/schemas/getProductPathSchema.ts";
import { getProductQuerySchema } from "../../../../../../modules/registry/schemas/getProductQuerySchema.ts";
import { productsDocumentSchema } from "../../../../../../modules/registry/schemas/productsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getProduct",
    tags: ["products"],
    summary: "Get a product",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" }, description: "Product slug." },
      { name: "fields[products]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ProductsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/products/{id}`: Get a product. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getProduct",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: productsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getProductPathSchema);
    const query = await readValidatedQuery(event, { schema: getProductQuerySchema });
    return getProductHandler(readRequestContext(event), { path, query });
  },
});
