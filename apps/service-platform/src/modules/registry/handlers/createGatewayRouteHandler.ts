import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateGatewayRouteRequest } from "../interfaces/CreateGatewayRouteRequest.ts";
import { toGatewayRouteResource } from "../mappers/toGatewayRouteResource.ts";
import { createGatewayRoute } from "../services/createGatewayRoute.ts";

/**
 * `POST /gateway-routes`: registers a gateway route of the calling service.
 */
export async function createGatewayRouteHandler(
  context: RequestContext,
  input: CreateGatewayRouteRequest,
): Promise<OperationResult> {
  const created = await createGatewayRoute(context, input.body.data.attributes);
  return createResourceResult({ status: 201, resource: toGatewayRouteResource(created) });
}
