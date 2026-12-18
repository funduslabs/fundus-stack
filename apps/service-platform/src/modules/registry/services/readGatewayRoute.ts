import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import { findGatewayRoute } from "../repositories/findGatewayRoute.ts";
import { routingServiceOf } from "./routingServiceOf.ts";

/**
 * Reads one gateway route of the calling service (`routingServiceOf`, else
 * `403`); a missing one, one of another service or of another organization,
 * is `404`.
 *
 * @param context - The request context.
 * @param input - The id of the route.
 * @returns The route, or why it is not answered.
 */
export async function readGatewayRoute(
  context: RequestContext,
  input: { readonly gatewayRouteId: string },
): Promise<IResult<GatewayRoute, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = routingServiceOf(context);
  if (!service.isOk) return service;
  const gatewayRoute = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findGatewayRoute(transaction, { service: service.value, ...input }),
  });
  return gatewayRoute === undefined ? err(notFoundError("The gateway route")) : ok(gatewayRoute);
}
