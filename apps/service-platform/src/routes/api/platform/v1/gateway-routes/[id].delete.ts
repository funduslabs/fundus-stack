import { readValidatedHeaders } from "../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { deleteGatewayRouteHandler } from "../../../../../modules/registry/services/deleteGatewayRouteHandler.ts";
import { deleteGatewayRouteHeadersSchema } from "../../../../../modules/registry/schemas/deleteGatewayRouteHeadersSchema.ts";
import { gatewayRoutePathSchema } from "../../../../../modules/registry/schemas/gatewayRoutePathSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteGatewayRoute",
    tags: ["gateway-routes"],
    summary: "Delete a gateway route of the calling service",
    description:
      "Removes the route; its address answers 404 from the next call on. Only with the credential of a service (403); a route of another service is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.gateway_route.deleted"],
  },
});

/** `DELETE /gateway-routes/{id}`: Delete a gateway route of the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteGatewayRoute",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, gatewayRoutePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, deleteGatewayRouteHeadersSchema);
    return deleteGatewayRouteHandler(orThrowHttpError(readRequestContext(event)), { path, headers });
  },
});
