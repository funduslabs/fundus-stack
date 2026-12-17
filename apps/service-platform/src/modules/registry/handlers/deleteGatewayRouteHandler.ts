import type { OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteGatewayRouteRequest } from "../interfaces/DeleteGatewayRouteRequest.ts";
import { deleteGatewayRoute } from "../services/deleteGatewayRoute.ts";

/**
 * `DELETE /gateway-routes/{id}`: removes a gateway route of the calling service.
 */
export async function deleteGatewayRouteHandler(
  context: RequestContext,
  input: DeleteGatewayRouteRequest,
): Promise<OperationResult> {
  await deleteGatewayRoute(context, { gatewayRouteId: input.path.id, ifMatch: input.headers["if-match"] });
  return { status: 204 };
}
