import { jsonApiMediaType, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  listProductsHandler,
  listProductsQuerySchema,
  productsListDocumentSchema,
} from "../../../../../../modules/registry/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listProducts",
    tags: ["products"],
    summary: "List the products offered to the organization",
    description:
      "Every product configured in fundus.config.yaml is offered to every organization; organizations acquire one with `POST /organization/licenses`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[licensed]",
        in: "query",
        schema: {
          type: "boolean",
          description: "Only products whose license gives access (`trial`, `active`, `cancelled`).",
        },
      },
      {
        name: "filter[usable]",
        in: "query",
        schema: {
          type: "boolean",
          description:
            "Only licensed products whose `<namespace>.use` the caller holds; what the host loads.",
        },
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `name`.",
      },
      { name: "include", in: "query", schema: { type: "string" }, description: "Relationships: `license`." },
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
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "member",
  },
});

/** `GET /organization/products`: List the products offered to the organization. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listProducts",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: productsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listProductsQuerySchema });
    return listProductsHandler(readRequestContext(event), { query });
  },
});
