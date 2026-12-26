import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IProductView } from "../interfaces/IProductView.ts";
import { isProductUsable } from "./isProductUsable.ts";

/**
 * The products the caller may see in the overview: every product for the
 * owner and the admins (`platform.manage_organization`), so that they see
 * which ones are not enabled; for everybody else only the usable ones
 * (`isProductUsable`).
 *
 * @param context - The request context.
 * @param views - Every installed product with whether it is enabled.
 * @returns The products the caller may see, or why that could not be checked.
 */
export async function usableProductsOf(
  context: IRequestContext,
  views: readonly IProductView[],
): Promise<IResult<IProductView[], IRequestError>> {
  if (views.length === 0) return ok([]);
  const administrator = await hasTenantPermission(context, { permission: "platform.manage_organization" });
  if (!administrator.isOk) return administrator;
  if (administrator.value) return ok([...views]);
  const usable = await Promise.all(views.map((view) => isProductUsable(context, view)));
  const failed = usable.find((result) => !result.isOk);
  if (failed !== undefined && !failed.isOk) return failed;
  return ok(views.filter((_view, index) => usable[index]?.isOk === true && usable[index].value));
}
