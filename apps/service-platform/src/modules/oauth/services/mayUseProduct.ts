import { holdsPermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import { hasLicensedAccess } from "../../registry/index.ts";
import type { ProductUseInput } from "../interfaces/ProductUseInput.ts";

/**
 * Whether a user may use a product now: the organization's license gives
 * access (`trial`, `active`, `cancelled` before its end) and the user
 * holds `<namespace>.use`.
 */
export async function mayUseProduct(context: RequestContext, input: ProductUseInput): Promise<boolean> {
  const product = findRegisteredProduct(context, input.product);
  if (product === undefined) return false;
  const licensed = await hasLicensedAccess(context, {
    tenantId: input.principal.tenantId,
    product: product.slug,
  });
  if (!licensed) return false;
  return holdsPermission(
    { ...context, principal: input.principal },
    { permissionId: `${product.namespace}.use` },
  );
}
