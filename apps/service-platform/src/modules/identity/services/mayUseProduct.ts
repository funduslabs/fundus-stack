import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { holdsPermission } from "../../../services/holdsPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { ProductUseInput } from "../interfaces/ProductUseInput.ts";

/**
 * Whether a user may use a product now: it is enabled for the user's tenant
 * and the user holds `<slug>.use`.
 *
 * @param context - The request.
 * @param input - The user and the product.
 * @returns Whether the user may use it, or why the check failed.
 */
export async function mayUseProduct(
  context: RequestContext,
  input: ProductUseInput,
): Promise<IResult<boolean, RequestError>> {
  const product = findRegisteredProduct(context, input.product);
  if (product === undefined) return ok(false);
  const enabled = await isProductEnabled(context, {
    tenantId: input.principal.tenantId,
    product: product.slug,
  });
  if (!enabled) return ok(false);
  return holdsPermission({ ...context, principal: input.principal }, { permissionId: `${product.slug}.use` });
}
