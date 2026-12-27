import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetProxyRouteRequest } from "../interfaces/IGetProxyRouteRequest.ts";
import { toProxyRouteResource } from "./toProxyRouteResource.ts";
import { readProxyRoute } from "./readProxyRoute.ts";

/**
 * `GET /proxy-routes/{id}`: one proxy route of the calling service.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the route's id and sparse fieldsets.
 * @returns The `200` with the route and its `ETag`, or the error of the lookup, e.g. `not_found`.
 */
export async function getProxyRouteHandler(
  context: IRequestContext,
  input: IGetProxyRouteRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const proxyRoute = await readProxyRoute(context, { proxyRouteId: input.path.id });
  if (!proxyRoute.isOk) return proxyRoute;
  return ok(
    createResourceResult({
      status: 200,
      resource: toProxyRouteResource(proxyRoute.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
