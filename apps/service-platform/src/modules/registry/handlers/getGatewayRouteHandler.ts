import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetGatewayRouteRequest } from "../interfaces/GetGatewayRouteRequest.ts";
import { toGatewayRouteResource } from "../mappers/toGatewayRouteResource.ts";
import { readGatewayRoute } from "../services/readGatewayRoute.ts";

/**
 * `GET /gateway-routes/{id}`: one gateway route of the calling service.
 */
export async function getGatewayRouteHandler(
  context: RequestContext,
  input: GetGatewayRouteRequest,
): Promise<OperationResult> {
  const gatewayRoute = await readGatewayRoute(context, { gatewayRouteId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toGatewayRouteResource(gatewayRoute),
    fieldsets: parseFieldsets(input.query),
  });
}
