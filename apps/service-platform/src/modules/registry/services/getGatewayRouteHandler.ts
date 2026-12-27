import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetGatewayRouteRequest } from "../interfaces/IGetGatewayRouteRequest.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { readGatewayRoute } from "./readGatewayRoute.ts";

/**
 * `GET /gateway-routes/{id}`: one gateway route of the calling service.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the route's id and sparse fieldsets.
 * @returns The `200` with the route and its `ETag`, or the error of the lookup, e.g. `not_found`.
 */
export async function getGatewayRouteHandler(
  context: IRequestContext,
  input: IGetGatewayRouteRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const gatewayRoute = await readGatewayRoute(context, { gatewayRouteId: input.path.id });
  if (!gatewayRoute.isOk) return gatewayRoute;
  return ok(
    createResourceResult({
      status: 200,
      resource: toGatewayRouteResource(gatewayRoute.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
