import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type OperationResult, type RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateGatewayRouteRequest } from "../interfaces/UpdateGatewayRouteRequest.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { updateGatewayRoute } from "./updateGatewayRoute.ts";

/**
 * `PATCH /gateway-routes/{id}`: changes the URL or the certificate
 * authority of a gateway route, or switches it on or off.
 */
export async function updateGatewayRouteHandler(
  context: RequestContext,
  input: UpdateGatewayRouteRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const gatewayRoute = await updateGatewayRoute(context, {
    gatewayRouteId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!gatewayRoute.isOk) return gatewayRoute;
  return ok(createResourceResult({ status: 200, resource: toGatewayRouteResource(gatewayRoute.value) }));
}
