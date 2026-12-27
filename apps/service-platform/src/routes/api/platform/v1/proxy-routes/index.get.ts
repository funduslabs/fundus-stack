import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { proxyRoutesListDocumentSchema } from "../../../../../modules/registry/schemas/proxyRoutesListDocumentSchema.ts";
import { listProxyRoutesHandler } from "../../../../../modules/registry/services/listProxyRoutesHandler.ts";
import { listProxyRoutesQuerySchema } from "../../../../../modules/registry/schemas/listProxyRoutesQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listProxyRoutes",
    tags: ["proxy-routes"],
    summary: "List the proxy routes of the calling service",
    description:
      "The routes the calling service registered in the organization; those of other services are not listed. Only with the credential of a service (403). Default order: by target.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `target`, `createdAt`.",
      },
      { name: "fields[proxy-routes]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/ProxyRoutesListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /proxy-routes`: List the proxy routes of the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listProxyRoutes",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: proxyRoutesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listProxyRoutesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listProxyRoutesHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
