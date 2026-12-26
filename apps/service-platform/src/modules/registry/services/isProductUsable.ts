import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { holdsPermission } from "../../../services/holdsPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IProductView } from "../interfaces/IProductView.ts";

/**
 * Whether the caller may use a product: it is enabled for the organization,
 * its manifest was read and the caller holds `<slug>.use`.
 *
 * @param context - The request context.
 * @param view - The product with whether it is enabled.
 * @returns Whether the caller may use it, or why that could not be checked.
 */
export async function isProductUsable(
  context: IRequestContext,
  view: IProductView,
): Promise<IResult<boolean, IRequestError>> {
  if (!view.isEnabled || view.product.manifest === undefined) return ok(false);
  return holdsPermission(context, { permissionId: `${view.product.slug}.use` });
}
