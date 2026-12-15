import { jsonApiMediaType, readValidatedHeaders, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  resourcesListDocumentSchema,
  listAuthorizedResourcesHandler,
  listAuthorizedResourcesHeadersSchema,
  listAuthorizedResourcesQuerySchema,
} from "../../../../../modules/access/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listAuthorizedResources",
    tags: ["authz"],
    summary: "List resource ids a subject has a permission on",
    description:
      "Use when few resources are visible; otherwise page through SQL and use `POST /authz/evaluations`. A type of a product that is not enabled for the tenant lists none. Asking about another subject without `platform.view_access` is a `403` (`permission_not_held`).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      {
        name: "filter[type]",
        in: "query",
        required: true,
        schema: { type: "string", pattern: "^[a-z0-9_/]+$", examples: ["mcp_gateway/server"] },
      },
      {
        name: "filter[permission]",
        in: "query",
        required: true,
        schema: { type: "string", pattern: "^[a-z0-9_]+$" },
      },
      {
        name: "filter[subject]",
        in: "query",
        schema: { $ref: "#/components/schemas/SubjectRef" },
        description: "Defaults to the caller.",
      },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      { name: "fields[resources]", in: "query", schema: { type: "string" } },
      { $ref: "#/components/parameters/Consistency" },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ResourcesListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /authz/resources`: List resource ids a subject has a permission on. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listAuthorizedResources",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: resourcesListDocumentSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listAuthorizedResourcesQuerySchema });
    const headers = readValidatedHeaders(event, listAuthorizedResourcesHeadersSchema);
    return listAuthorizedResourcesHandler(readRequestContext(event), { query, headers });
  },
});
