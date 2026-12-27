import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "./findRegisteredProduct.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import type { IGatewayRoute } from "../interfaces/IGatewayRoute.ts";
import type { IGatewayRouteAudience } from "../interfaces/IGatewayRouteAudience.ts";
import { findGatewayRouteOfTarget } from "../repositories/findGatewayRouteOfTarget.ts";
import { isProductEnabled } from "./isProductEnabled.ts";

/**
 * The gateway route of the request's tenant that a call to
 * `/api/<service>/v1/proxy/<target>/…` takes, read fresh for every call, so
 * that switching it takes effect with the next one. `undefined` unless it
 * exists, is switched on, and its service is a service of the installation
 * that the tenant enabled: the route of a service the tenant cannot use
 * does not exist either. It checks no permission.
 *
 * @param context - The request context with the tenant.
 * @param input - The service and the target of the route.
 * @returns The route or `undefined`, or `not_found` without a tenant.
 */
export async function lookupGatewayRoute(
  context: IRequestContext,
  input: IGatewayRouteAudience,
): Promise<IResult<IGatewayRoute | undefined, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  if (findRegisteredProduct(input.service) === undefined) return ok(undefined);
  if (!(await isProductEnabled(context, { tenantId, product: input.service }))) return ok(undefined);
  const route = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findGatewayRouteOfTarget(transaction, input),
  });
  return ok(route?.isEnabled === true ? route : undefined);
}
