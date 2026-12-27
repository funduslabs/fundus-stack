import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IProductSlug } from "../../../interfaces/IProductSlug.ts";
import type { IProductView } from "../interfaces/IProductView.ts";
import { productViewsOf } from "./productViewsOf.ts";
import { usableProductsOf } from "./usableProductsOf.ts";

/**
 * Reads one product of the installation, by slug, with whether it is enabled
 * for the organization. The owner and the admins see every product; everybody
 * else only a product they may use. An unknown product, or one the caller may
 * not see, is `404`: the answer is the same for both.
 *
 * @param context - The request context.
 * @param input - The slug of the product.
 * @returns The product, or why it is not answered.
 */
export async function readProduct(
  context: IRequestContext,
  input: IProductSlug,
): Promise<IResult<IProductView, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.view_directory" });
  if (!permitted.isOk) return permitted;
  const views = await productViewsOf(context);
  if (!views.isOk) return views;
  const usable = await usableProductsOf(context, views.value);
  if (!usable.isOk) return usable;
  const view = usable.value.find((candidate) => candidate.product.slug === input.product);
  return view === undefined ? err(notFoundError("The product")) : ok(view);
}
