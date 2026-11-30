import { permissionNotHeldError, productOf } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { namespaceOf } from "../../../shared/products/index.ts";

/**
 * The namespace of the product principal of the request; `403`
 * `permission_not_held` for every other principal, since only products
 * change raw relationships (ADR G-0012 §6.3).
 */
export function productNamespaceOf(context: RequestContext): string {
  const product = productOf(context);
  if (product === undefined) {
    throw permissionNotHeldError("Only product principals change relationships, in their own namespace.");
  }
  return namespaceOf(product);
}
