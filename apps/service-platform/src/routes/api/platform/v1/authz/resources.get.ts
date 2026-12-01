import { readValidatedHeaders, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  authorizedResourcesListSchema,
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
      "Plain JSON. Use when few resources are visible; otherwise page through SQL and use `POST /authz/evaluations`. Asking about another subject without `platform.view_access` is a `403` (`permission_not_held`).",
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
      { $ref: "#/components/parameters/AuthzPageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/Consistency" },
    ],
    responses: {
      "200": {
        description: "OK",
        content: { "application/json": { schema: { $ref: "#/components/schemas/AuthorizedResourcesList" } } },
      },
      "400": { $ref: "#/components/responses/AuthzBadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "self; another subject needs platform.view_access or a product principal",
  },
});

/** `GET /authz/resources`: List resource ids a subject has a permission on. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listAuthorizedResources",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
      errorFormat: { kind: "jsonApi", contentType: "application/json" },
    }),
    operationResponses({ "200": { contentType: "application/json", schema: authorizedResourcesListSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listAuthorizedResourcesQuerySchema });
    const headers = readValidatedHeaders(event, listAuthorizedResourcesHeadersSchema);
    return listAuthorizedResourcesHandler(readRequestContext(event), { query, headers });
  },
});
