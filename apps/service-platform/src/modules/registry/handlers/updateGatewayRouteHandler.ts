import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateGatewayRouteRequest } from "../interfaces/UpdateGatewayRouteRequest.ts";
import { toGatewayRouteResource } from "../mappers/toGatewayRouteResource.ts";
import { updateGatewayRoute } from "../services/updateGatewayRoute.ts";

/**
 * `PATCH /gateway-routes/{id}`: changes the URL or the certificate
 * authority of a gateway route, or switches it on or off.
 */
export async function updateGatewayRouteHandler(
  context: RequestContext,
  input: UpdateGatewayRouteRequest,
): Promise<OperationResult> {
  const gatewayRoute = await updateGatewayRoute(context, {
    gatewayRouteId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toGatewayRouteResource(gatewayRoute) });
}
