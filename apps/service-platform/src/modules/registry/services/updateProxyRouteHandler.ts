import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateProxyRouteRequest } from "../interfaces/IUpdateProxyRouteRequest.ts";
import { toProxyRouteResource } from "./toProxyRouteResource.ts";
import { updateProxyRoute } from "./updateProxyRoute.ts";

/**
 * `PATCH /proxy-routes/{id}`: changes the URL or the certificate
 * authority of a proxy route, or switches it on or off.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the route's id, the update document and its `If-Match`.
 * @returns The `200` with the route as stored, or the error of the update, e.g. a stale `ETag`.
 */
export async function updateProxyRouteHandler(
  context: IRequestContext,
  input: IUpdateProxyRouteRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const proxyRoute = await updateProxyRoute(context, {
    proxyRouteId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!proxyRoute.isOk) return proxyRoute;
  return ok(createResourceResult({ status: 200, resource: toProxyRouteResource(proxyRoute.value) }));
}
