import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { holdsPermission } from "../../../services/holdsPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import { findEnabledProduct } from "../../../repositories/findEnabledProduct.ts";
import type { IMayUseProductArgs } from "../interfaces/IMayUseProductArgs.ts";

/**
 * Whether a user may use a product now: it is enabled for the user's tenant
 * and the user holds `<slug>.use`.
 *
 * @param context - The request.
 * @param input - The user, the product and the caller's transaction, if one is open.
 * @returns Whether the user may use it, or why the check failed.
 */
export async function mayUseProduct(
  context: IRequestContext,
  input: IMayUseProductArgs,
): Promise<IResult<boolean, IRequestError>> {
  const product = findRegisteredProduct(input.product);
  if (product === undefined) return ok(false);
  const { transaction } = input;
  const isEnabled =
    transaction === undefined
      ? await isProductEnabled(context, { tenantId: input.principal.tenantId, product: product.slug })
      : (await findEnabledProduct(transaction, { product: product.slug })) !== undefined;
  if (!isEnabled) return ok(false);
  return holdsPermission({ ...context, principal: input.principal }, { permissionId: `${product.slug}.use` });
}
