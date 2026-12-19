import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateGatewayRouteRequest } from "../interfaces/ICreateGatewayRouteRequest.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { createGatewayRoute } from "./createGatewayRoute.ts";

/**
 * `POST /gateway-routes`: registers a gateway route of the calling service.
 */
export async function createGatewayRouteHandler(
  context: IRequestContext,
  input: ICreateGatewayRouteRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const created = await createGatewayRoute(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(createResourceResult({ status: 201, resource: toGatewayRouteResource(created.value) }));
}
