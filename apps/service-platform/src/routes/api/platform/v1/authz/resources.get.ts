import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { resourcesListDocumentSchema } from "../../../../../modules/access/schemas/resourcesListDocumentSchema.ts";
import { listAuthorizedResourcesHandler } from "../../../../../modules/access/services/listAuthorizedResourcesHandler.ts";
import { listAuthorizedResourcesHeadersSchema } from "../../../../../modules/access/schemas/listAuthorizedResourcesHeadersSchema.ts";
import { listAuthorizedResourcesQuerySchema } from "../../../../../modules/access/schemas/listAuthorizedResourcesQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listAuthorizedResources",
    tags: ["authz"],
    summary: "List resource ids the caller has a permission on",
    description:
      "Lists the ids the caller itself, the `sub` of its token, has the permission on, among the resources of the tenant and those of the installation that belong to no tenant, such as `product`. Use when few resources are visible; otherwise page through SQL and use `POST /authz/evaluations`. A type of a product that is not enabled for the tenant lists none. The relations internal to the schema are a bad request for every caller (`400`): `tenant` `assigned_<permission>` and every permission of `role`; ask for the permission on `tenant`. Another subject is asked about with `GET /authz/subject-resources`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      {
        name: "filter[type]",
        in: "query",
        required: true,
        schema: { type: "string", pattern: "^[a-z0-9_/-]+$", examples: ["gateway/server"] },
      },
      {
        name: "filter[permission]",
        in: "query",
        required: true,
        schema: { type: "string", pattern: "^[a-z0-9_]+$" },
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
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /authz/resources`: List resource ids the caller has a permission on. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listAuthorizedResources",
      security: [["productJwt"]],
    }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: resourcesListDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listAuthorizedResourcesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, listAuthorizedResourcesHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await listAuthorizedResourcesHandler(context.value, {
      query: query.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
