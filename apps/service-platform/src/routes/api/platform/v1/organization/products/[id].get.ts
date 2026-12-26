import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { getProductHandler } from "../../../../../../modules/registry/services/getProductHandler.ts";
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
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: productsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getProductPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getProductQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getProductHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
