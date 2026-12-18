import { holdsPermission } from "../../../services/holdsPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Whether the caller may use a product: it is enabled for the organization,
 * its manifest was read and the caller holds `<slug>.use`.
 */
export async function isProductUsable(context: RequestContext, view: ProductView): Promise<boolean> {
  return (
    view.enabled &&
    view.product.manifest !== undefined &&
    orThrowHttpError(await holdsPermission(context, { permissionId: `${view.product.slug}.use` }))
  );
}
