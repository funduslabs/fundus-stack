import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetGatewayRouteRequest } from "../interfaces/GetGatewayRouteRequest.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { readGatewayRoute } from "./readGatewayRoute.ts";

/**
 * `GET /gateway-routes/{id}`: one gateway route of the calling service.
 */
export async function getGatewayRouteHandler(
  context: RequestContext,
  input: GetGatewayRouteRequest,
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
