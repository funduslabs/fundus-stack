import { jsonApiMediaType, readValidatedPath, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  getProductHandler,
  getProductPathSchema,
  getProductQuerySchema,
  productsDocumentSchema,
} from "../../../../../../modules/registry/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getProduct",
    tags: ["products"],
    summary: "Get a product",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" }, description: "Product slug." },
      { name: "include", in: "query", schema: { type: "string" }, description: "Relationships: `license`." },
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
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "member",
  },
});

/** `GET /organization/products/{id}`: Get a product. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getProduct",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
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
