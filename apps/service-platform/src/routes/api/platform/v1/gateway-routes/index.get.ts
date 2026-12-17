import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import { gatewayRoutesListDocumentSchema } from "../../../../../modules/registry/schemas/gatewayRoutesListDocumentSchema.ts";
import { listGatewayRoutesHandler } from "../../../../../modules/registry/handlers/listGatewayRoutesHandler.ts";
import { listGatewayRoutesQuerySchema } from "../../../../../modules/registry/schemas/listGatewayRoutesQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listGatewayRoutes",
    tags: ["gateway-routes"],
    summary: "List the gateway routes of the calling service",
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
      { name: "fields[gateway-routes]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/GatewayRoutesListDocument" },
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

/** `GET /gateway-routes`: List the gateway routes of the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listGatewayRoutes",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: gatewayRoutesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listGatewayRoutesQuerySchema });
    return listGatewayRoutesHandler(readRequestContext(event), { query });
  },
});
