import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateGatewayRouteRequest } from "../interfaces/ICreateGatewayRouteRequest.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { createGatewayRoute } from "./createGatewayRoute.ts";

/**
 * `POST /gateway-routes`: registers a gateway route of the calling service.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the attributes of the new route.
 * @returns The `201` with the new route, or the error of the registration, e.g. a taken target.
 */
export async function createGatewayRouteHandler(
  context: IRequestContext,
  input: ICreateGatewayRouteRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const created = await createGatewayRoute(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(createResourceResult({ status: 201, resource: toGatewayRouteResource(created.value) }));
}
