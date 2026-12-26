import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateGatewayRouteRequest } from "../interfaces/IUpdateGatewayRouteRequest.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { updateGatewayRoute } from "./updateGatewayRoute.ts";

/**
 * `PATCH /gateway-routes/{id}`: changes the URL or the certificate
 * authority of a gateway route, or switches it on or off.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the route's id, the update document and its `If-Match`.
 * @returns The `200` with the route as stored, or the error of the update, e.g. a stale `ETag`.
 */
export async function updateGatewayRouteHandler(
  context: IRequestContext,
  input: IUpdateGatewayRouteRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const gatewayRoute = await updateGatewayRoute(context, {
    gatewayRouteId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!gatewayRoute.isOk) return gatewayRoute;
  return ok(createResourceResult({ status: 200, resource: toGatewayRouteResource(gatewayRoute.value) }));
}
