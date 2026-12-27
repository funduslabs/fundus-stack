import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListGatewayRoutesRequest } from "../interfaces/IListGatewayRoutesRequest.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { listGatewayRoutes } from "./listGatewayRoutes.ts";

/**
 * `GET /gateway-routes`: a page of the calling service's gateway routes.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with sort, page and sparse fieldsets.
 * @returns The `200` with the page and its links, or the error of the listing, e.g. a bad cursor.
 */
export async function listGatewayRoutesHandler(
  context: IRequestContext,
  input: IListGatewayRoutesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listGatewayRoutes(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((gatewayRoute) =>
        applySparseFieldsets({ resource: toGatewayRouteResource(gatewayRoute), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
