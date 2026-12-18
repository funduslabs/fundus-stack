import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteGatewayRouteRequest } from "../interfaces/DeleteGatewayRouteRequest.ts";
import { deleteGatewayRoute } from "./deleteGatewayRoute.ts";

/**
 * `DELETE /gateway-routes/{id}`: removes a gateway route of the calling service.
 */
export async function deleteGatewayRouteHandler(
  context: RequestContext,
  input: DeleteGatewayRouteRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteGatewayRoute(context, {
    gatewayRouteId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!done.isOk) return done;
  return ok({ status: 204 });
}
