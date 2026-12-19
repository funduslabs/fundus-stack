import { type IResult, ok } from "@fundusstack/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListGatewayRoutesRequest } from "../interfaces/IListGatewayRoutesRequest.ts";
import { toGatewayRouteResource } from "./toGatewayRouteResource.ts";
import { listGatewayRoutes } from "./listGatewayRoutes.ts";

/**
 * `GET /gateway-routes`: a page of the calling service's gateway routes.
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
