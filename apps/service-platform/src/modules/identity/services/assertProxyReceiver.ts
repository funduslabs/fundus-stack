import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findModuleService } from "../../../services/findModuleService.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { lookupCustomerServices } from "../../../services/lookupCustomerServices.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import { isCustomerServiceSlug } from "../../../services/isCustomerServiceSlug.ts";
import { proxyRouteAudienceOf } from "../../../services/proxyRouteAudienceOf.ts";
import { lookupProxyRoute } from "../../../services/lookupProxyRoute.ts";
import { oauthError } from "../../../errors/oauthError.ts";

/**
 * Refuses (`invalid_target`) a receiver of a JWT for the proxy unless it
 * is the platform, a service of the installation the tenant enabled, the
 * service of a module that belongs to no product (which every tenant has), an
 * active customer service of the tenant, or a proxy route of the tenant
 * that is switched on (`lookupProxyRoute`).
 *
 * @param context - The request.
 * @param input - The tenant and the receiver.
 * @returns Nothing, `invalid_target`, or why the lookup failed.
 */
export async function assertProxyReceiver(
  context: IRequestContext,
  input: { readonly tenantId: string; readonly audience: string },
): Promise<IResult<void, IRequestError>> {
  if (input.audience === "platform") return ok(undefined);
  const route = proxyRouteAudienceOf(input.audience);
  if (route !== undefined) {
    const found = await lookupProxyRoute(context, route);
    if (!found.isOk) return found;
    return found.value === undefined ? err(unreachable()) : ok(undefined);
  }
  if (isCustomerServiceSlug(input.audience)) {
    const services = await lookupCustomerServices(context);
    if (!services.isOk) return services;
    const isActive = services.value.some(
      (service) => service.slug === input.audience && service.status === "active",
    );
    return isActive ? ok(undefined) : err(unreachable());
  }
  return (await isInstalledService(context, input)) ? ok(undefined) : err(unreachable());
}

/** Whether the receiver is the service of a module without a product, or a product the tenant enabled. */
async function isInstalledService(
  context: IRequestContext,
  input: { readonly tenantId: string; readonly audience: string },
): Promise<boolean> {
  if (findModuleService(input.audience) !== undefined) return true;
  const product = findRegisteredProduct(input.audience);
  if (product === undefined) return false;
  return isProductEnabled(context, { tenantId: input.tenantId, product: product.slug });
}

/** The refusal of a receiver the caller may not reach. */
function unreachable(): IRequestError {
  return oauthError("invalid_target", "audience is not a service the caller may reach.");
}
