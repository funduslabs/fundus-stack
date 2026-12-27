import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateProxyRouteRequest } from "../interfaces/ICreateProxyRouteRequest.ts";
import { toProxyRouteResource } from "./toProxyRouteResource.ts";
import { createProxyRoute } from "./createProxyRoute.ts";

/**
 * `POST /proxy-routes`: registers a proxy route of the calling service.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the attributes of the new route.
 * @returns The `201` with the new route, or the error of the registration, e.g. a taken target.
 */
export async function createProxyRouteHandler(
  context: IRequestContext,
  input: ICreateProxyRouteRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const created = await createProxyRoute(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(createResourceResult({ status: 201, resource: toProxyRouteResource(created.value) }));
}
