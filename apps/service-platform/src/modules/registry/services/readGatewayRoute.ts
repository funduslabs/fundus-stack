import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import { findGatewayRoute } from "../repositories/findGatewayRoute.ts";
import { routingServiceOf } from "./routingServiceOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one gateway route of the calling service (`routingServiceOf`, else
 * `403`); a missing one, one of another service or of another organization,
 * is `404`.
 */
export async function readGatewayRoute(
  context: RequestContext,
  input: { readonly gatewayRouteId: string },
): Promise<GatewayRoute> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const service = routingServiceOf(context);
  const gatewayRoute = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findGatewayRoute(transaction, { service, ...input }),
  });
  if (gatewayRoute === undefined) throw toHttpError(notFoundError("The gateway route"));
  return gatewayRoute;
}
