import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListProxyRoutesRequest } from "../interfaces/IListProxyRoutesRequest.ts";
import { toProxyRouteResource } from "./toProxyRouteResource.ts";
import { listProxyRoutes } from "./listProxyRoutes.ts";

/**
 * `GET /proxy-routes`: a page of the calling service's proxy routes.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with sort, page and sparse fieldsets.
 * @returns The `200` with the page and its links, or the error of the listing, e.g. a bad cursor.
 */
export async function listProxyRoutesHandler(
  context: IRequestContext,
  input: IListProxyRoutesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listProxyRoutes(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((proxyRoute) =>
        applySparseFieldsets({ resource: toProxyRouteResource(proxyRoute), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
