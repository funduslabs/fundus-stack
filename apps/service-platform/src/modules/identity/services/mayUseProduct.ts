import { holdsPermission } from "../../../services/holdsPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { ProductUseInput } from "../interfaces/ProductUseInput.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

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
  return orThrowHttpError(
    await holdsPermission(
      { ...context, principal: input.principal },
      { permissionId: `${product.slug}.use` },
    ),
  );
}
