import { jsonApiMediaType, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { listLicensesHandler, listLicensesQuerySchema } from "../../../../../../modules/registry/index.ts";
import { licensesListDocumentSchema } from "../../../../../../shared/schemas/licensesListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listLicenses",
    tags: ["products"],
    summary: "List the organization's product licenses",
    description:
      "Products read their plan, limits and usage here with their credential (`filter[product]=<slug>`); the JWT carries no entitlements.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[product]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[status]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `createdAt`.",
      },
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
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LicensesListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "member, or a product principal for its own product",
  },
});

/** `GET /organization/licenses`: List the organization's product licenses. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listLicenses",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: licensesListDocumentSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listLicensesQuerySchema });
    return listLicensesHandler(readRequestContext(event), { query });
  },
});
