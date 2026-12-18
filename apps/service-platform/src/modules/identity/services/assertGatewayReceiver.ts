import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { lookupCustomerServices } from "../../../services/lookupCustomerServices.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import { isCustomerServiceSlug } from "../../../services/isCustomerServiceSlug.ts";
import { gatewayRouteAudienceOf } from "../../../services/gatewayRouteAudienceOf.ts";
import { lookupGatewayRoute } from "../../../services/lookupGatewayRoute.ts";
import { oauthError } from "../../../errors/oauthError.ts";

/**
 * Refuses (`invalid_target`) a receiver of a JWT for the gateway unless it
 * is the platform, a service of the installation the tenant enabled, an
 * active customer service of the tenant, or a gateway route of the tenant
 * that is switched on (`lookupGatewayRoute`).
 *
 * @param context - The request.
 * @param input - The tenant and the receiver.
 * @returns Nothing, `invalid_target`, or why the lookup failed.
 */
export async function assertGatewayReceiver(
  context: RequestContext,
  input: { readonly tenantId: string; readonly audience: string },
): Promise<IResult<void, RequestError>> {
  if (input.audience === "platform") return ok(undefined);
  const route = gatewayRouteAudienceOf(input.audience);
  if (route !== undefined) {
    const found = await lookupGatewayRoute(context, route);
    if (!found.isOk) return found;
    return found.value === undefined ? err(unreachable()) : ok(undefined);
  }
  if (isCustomerServiceSlug(input.audience)) {
    const services = await lookupCustomerServices(context);
    if (!services.isOk) return services;
    const active = services.value.some(
      (service) => service.slug === input.audience && service.status === "active",
    );
    return active ? ok(undefined) : err(unreachable());
  }
  const receiver = findRegisteredProduct(context, input.audience);
  const enabled =
    receiver !== undefined &&
    (await isProductEnabled(context, { tenantId: input.tenantId, product: receiver.slug }));
  return enabled ? ok(undefined) : err(unreachable());
}

/** The refusal of a receiver the caller may not reach. */
function unreachable(): RequestError {
  return oauthError("invalid_target", "audience is not a service the caller may reach.");
}
