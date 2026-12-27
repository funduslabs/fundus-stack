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
import { gatewayRoutePathSchema } from "../../../../../modules/registry/schemas/gatewayRoutePathSchema.ts";
import { gatewayRoutesDocumentSchema } from "../../../../../modules/registry/schemas/gatewayRoutesDocumentSchema.ts";
import { getGatewayRouteHandler } from "../../../../../modules/registry/services/getGatewayRouteHandler.ts";
import { getGatewayRouteQuerySchema } from "../../../../../modules/registry/schemas/getGatewayRouteQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getGatewayRoute",
    tags: ["gateway-routes"],
    summary: "Get a gateway route of the calling service",
    description:
      "Only with the credential of a service (403). A route of another service or of another organization is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[gateway-routes]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/GatewayRoutesDocument" } },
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

/** `GET /gateway-routes/{id}`: Get a gateway route of the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getGatewayRoute",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: gatewayRoutesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, gatewayRoutePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getGatewayRouteQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getGatewayRouteHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
