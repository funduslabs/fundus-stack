import { err, type IResult, ok } from "@fundusstack/core";
import { SECRET_PROVIDER_AUDIENCE } from "@fundusstack/secrets";
import { type IRequestError, WAY_OUT_AUDIENCE } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { IAssertReceiverArgs } from "../interfaces/IAssertReceiverArgs.ts";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import { oauthError } from "../../../errors/oauthError.ts";

/**
 * Refuses (`invalid_target`) a JWT that a service may not have for this
 * receiver in this tenant: the receiver must be the platform, the way out of
 * the gateway (`gateway`), the secret provider (`secret-provider`, only for
 * the service's own JWT) or another service of the installation that the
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
  const receiver = receiverOf(input);
  if (receiver === undefined) {
    return err(oauthError("invalid_target", "audience is not a service the caller may reach."));
  }
  const isEnabled = await isProductEnabled(context, { tenantId, product: service.slug });
  if (!isEnabled && !(audience === "platform" && input.canBeDisabled)) {
    return err(oauthError("invalid_target", "this product is not enabled for the tenant"));
  }
  if (receiver !== null && !(await isProductEnabled(context, { tenantId, product: receiver.slug }))) {
    return err(oauthError("invalid_target", "audience is not enabled for the tenant"));
  }
  return ok(undefined);
}

/**
 * The receiving service of an audience; `null` for the platform, the way
 * out of the gateway and the secret provider, `undefined` for one the caller
 * may not reach (unknown, itself, or the secret provider for a JWT that is
 * not the service's own).
 */
function receiverOf(input: IAssertReceiverArgs): IRegisteredProduct | null | undefined {
  const { service, audience } = input;
  // The platform, the way out of the gateway and the secret provider belong to the installation: no tenant enables them.
  if (audience === "platform" || audience === WAY_OUT_AUDIENCE) return null;
  if (audience === SECRET_PROVIDER_AUDIENCE) return input.canReachSecretProvider === true ? null : undefined;
  const receiver = findRegisteredProduct(audience);
  return receiver === undefined || receiver.slug === service.slug ? undefined : receiver;
}
