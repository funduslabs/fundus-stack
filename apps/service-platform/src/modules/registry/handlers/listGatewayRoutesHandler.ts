import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListGatewayRoutesRequest } from "../interfaces/ListGatewayRoutesRequest.ts";
import { toGatewayRouteResource } from "../mappers/toGatewayRouteResource.ts";
import { listGatewayRoutes } from "../services/listGatewayRoutes.ts";

/**
 * `GET /gateway-routes`: a page of the calling service's gateway routes.
 */
export async function listGatewayRoutesHandler(
  context: RequestContext,
  input: ListGatewayRoutesRequest,
): Promise<OperationResult> {
  const page = await listGatewayRoutes(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((gatewayRoute) =>
        applySparseFieldsets({ resource: toGatewayRouteResource(gatewayRoute), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
