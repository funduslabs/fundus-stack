import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { isProductUsable } from "./isProductUsable.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The products the caller may see in the overview: every product for the
 * owner and the admins (`platform.manage_organization`), so that they see
 * which ones are not enabled; for everybody else only the usable ones
 * (`isProductUsable`).
 */
export async function usableProductsOf(
  context: RequestContext,
  views: readonly ProductView[],
): Promise<ProductView[]> {
  if (views.length === 0) return [];
  if (orThrowHttpError(await hasTenantPermission(context, { permission: "platform.manage_organization" })))
    return [...views];
  const usable = await Promise.all(views.map((view) => isProductUsable(context, view)));
  return views.filter((_view, index) => usable[index] === true);
}
