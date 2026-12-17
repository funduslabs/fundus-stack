import { holdsPermission } from "../../../shared/authorization/holdsPermission.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/findRegisteredProduct.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { ProductUseInput } from "../interfaces/ProductUseInput.ts";

/**
 * Whether a user may use a product now: it is enabled for the user's tenant
 * and the user holds `<slug>.use`.
 */
export async function mayUseProduct(context: RequestContext, input: ProductUseInput): Promise<boolean> {
  const product = findRegisteredProduct(context, input.product);
  if (product === undefined) return false;
  const enabled = await isProductEnabled(context, {
    tenantId: input.principal.tenantId,
    product: product.slug,
  });
  if (!enabled) return false;
  return holdsPermission({ ...context, principal: input.principal }, { permissionId: `${product.slug}.use` });
}
