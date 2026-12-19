import { err, type IResult, ok } from "@fundusstack/core";
import { type IRequestError, WAY_OUT_AUDIENCE } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { IAssertReceiverArgs } from "../interfaces/IAssertReceiverArgs.ts";
import { oauthError } from "../../../errors/oauthError.ts";

/**
 * Refuses (`invalid_target`) a JWT that a service may not have for this
 * receiver in this tenant: the receiver must be the platform, the way out of
 * the gateway (`gateway`) or another service of the installation that the
 * tenant has enabled, and the calling
 * service must have its own product enabled. A service whose product the
 * tenant did not enable, or disabled again, gets a JWT only for `platform`
 * and only for itself: the platform accepts it to delete the data and the
 * relationships of that product, nothing else.
 *
 * @param context - The request.
 * @param input - The calling service, the tenant and the receiver.
 * @returns Nothing, or `invalid_target`.
 */
export async function assertReceiver(
  context: IRequestContext,
  input: IAssertReceiverArgs,
): Promise<IResult<void, IRequestError>> {
  const { service, tenantId, audience } = input;
  // The platform and the way out of the gateway belong to the installation: no tenant enables them.
  const isInstallationAudience = audience === "platform" || audience === WAY_OUT_AUDIENCE;
  const receiver = isInstallationAudience ? undefined : findRegisteredProduct(audience);
  if (!isInstallationAudience && (receiver === undefined || receiver.slug === service.slug)) {
    return err(oauthError("invalid_target", "audience is not a service the caller may reach."));
  }
  const isEnabled = await isProductEnabled(context, { tenantId, product: service.slug });
  if (!isEnabled && !(audience === "platform" && input.canBeDisabled)) {
    return err(oauthError("invalid_target", "this product is not enabled for the tenant"));
  }
  if (receiver !== undefined && !(await isProductEnabled(context, { tenantId, product: receiver.slug }))) {
    return err(oauthError("invalid_target", "audience is not enabled for the tenant"));
  }
  return ok(undefined);
}
