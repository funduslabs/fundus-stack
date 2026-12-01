import { jsonApiMediaType, readValidatedPath, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  getLicenseHandler,
  getLicensePathSchema,
  getLicenseQuerySchema,
} from "../../../../../../modules/registry/index.ts";
import { licensesDocumentSchema } from "../../../../../../shared/schemas/licensesDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getLicense",
    tags: ["products"],
    summary: "Get a product license",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      {
        name: "include",
        in: "query",
        schema: { type: "string" },
        description: "Relationships: `product`, `acquiredBy`.",
      },
      { name: "fields[licenses]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LicensesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "member, or a product principal for its own product",
  },
});

/** `GET /organization/licenses/{id}`: Get a product license. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getLicense",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: licensesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getLicensePathSchema);
    const query = await readValidatedQuery(event, { schema: getLicenseQuerySchema });
    return getLicenseHandler(readRequestContext(event), { path, query });
  },
});
