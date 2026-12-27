import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { proxyRoutePathSchema } from "../../../../../modules/registry/schemas/proxyRoutePathSchema.ts";
import { proxyRoutesDocumentSchema } from "../../../../../modules/registry/schemas/proxyRoutesDocumentSchema.ts";
import { getProxyRouteHandler } from "../../../../../modules/registry/services/getProxyRouteHandler.ts";
import { getProxyRouteQuerySchema } from "../../../../../modules/registry/schemas/getProxyRouteQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getProxyRoute",
    tags: ["proxy-routes"],
    summary: "Get a proxy route of the calling service",
    description:
      "Only with the credential of a service (403). A route of another service or of another organization is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[proxy-routes]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ProxyRoutesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /proxy-routes/{id}`: Get a proxy route of the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getProxyRoute",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: proxyRoutesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, proxyRoutePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getProxyRouteQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getProxyRouteHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
