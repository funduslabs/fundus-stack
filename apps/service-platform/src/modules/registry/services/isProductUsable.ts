import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { holdsPermission } from "../../../services/holdsPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ProductView } from "../interfaces/ProductView.ts";

/**
 * Whether the caller may use a product: it is enabled for the organization,
 * its manifest was read and the caller holds `<slug>.use`.
 *
 * @param context - The request context.
 * @param view - The product with whether it is enabled.
 * @returns Whether the caller may use it, or why that could not be checked.
 */
export async function isProductUsable(
  context: RequestContext,
  view: ProductView,
): Promise<IResult<boolean, IRequestError>> {
  if (!view.enabled || view.product.manifest === undefined) return ok(false);
  return holdsPermission(context, { permissionId: `${view.product.slug}.use` });
}
