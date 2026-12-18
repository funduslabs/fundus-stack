import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { findRegisteredProduct } from "./findRegisteredProduct.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import type { GatewayRoute } from "../interfaces/GatewayRoute.ts";
import type { GatewayRouteAudience } from "../interfaces/GatewayRouteAudience.ts";
import { findGatewayRouteOfTarget } from "../repositories/findGatewayRouteOfTarget.ts";
import { isProductEnabled } from "./isProductEnabled.ts";

/**
 * The gateway route of the request's tenant that a call to
 * `/api/<service>/v1/proxy/<target>/…` takes, read fresh for every call, so
 * that switching it takes effect with the next one. `undefined` unless it
 * exists, is switched on, and its service is a service of the installation
 * that the tenant enabled: the route of a service the tenant cannot use
 * does not exist either. It checks no permission.
 */
export async function lookupGatewayRoute(
  context: RequestContext,
  input: GatewayRouteAudience,
): Promise<IResult<GatewayRoute | undefined, RequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  if (findRegisteredProduct(context, input.service) === undefined) return ok(undefined);
  if (!(await isProductEnabled(context, { tenantId, product: input.service }))) return ok(undefined);
  const route = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findGatewayRouteOfTarget(transaction, input),
  });
  return ok(route?.isEnabled === true ? route : undefined);
}
