import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteGatewayRouteRequest } from "../interfaces/IDeleteGatewayRouteRequest.ts";
import { deleteGatewayRoute } from "./deleteGatewayRoute.ts";

/**
 * `DELETE /gateway-routes/{id}`: removes a gateway route of the calling service.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the route's id and its `If-Match`.
 * @returns The `204`, or the error of the removal, e.g. an unknown route or a stale `ETag`.
 */
export async function deleteGatewayRouteHandler(
  context: IRequestContext,
  input: IDeleteGatewayRouteRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteGatewayRoute(context, {
    gatewayRouteId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!done.isOk) return done;
  return ok({ status: 204 });
}
