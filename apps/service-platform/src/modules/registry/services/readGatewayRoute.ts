import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import { findGatewayRoute } from "../repositories/findGatewayRoute.ts";
import { routingServiceOf } from "./routingServiceOf.ts";

/**
 * Reads one gateway route of the calling service (`routingServiceOf`, else
 * `403`); a missing one, one of another service or of another organization,
 * is `404`.
 */
export async function readGatewayRoute(
  context: RequestContext,
  input: { readonly gatewayRouteId: string },
): Promise<GatewayRoute> {
  const tenantId = requestTenantOf(context).id;
  const service = routingServiceOf(context);
  const gatewayRoute = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findGatewayRoute(transaction, { service, ...input }),
  });
  if (gatewayRoute === undefined) throw notFoundError("The gateway route");
  return gatewayRoute;
}
