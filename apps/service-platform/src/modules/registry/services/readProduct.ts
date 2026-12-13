import { hasTenantPermission, notFoundError } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ProductSlugInput } from "../interfaces/ProductSlugInput.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { productViewsOf } from "./productViewsOf.ts";
import { usableProductsOf } from "./usableProductsOf.ts";

/**
 * Reads one product of the installation, by slug, with whether it is enabled
 * for the organization. The owner and the admins see every product; everybody
 * else only a product they may use. An unknown product, or one the caller may
 * not see, is `404`: the answer is the same for both.
 */
export async function readProduct(context: RequestContext, input: ProductSlugInput): Promise<ProductView> {
  const member = await hasTenantPermission(context, { permission: "member" });
  const views = member ? await productViewsOf(context) : [];
  const view = (await usableProductsOf(context, views)).find(
    (candidate) => candidate.product.slug === input.product,
  );
  if (view === undefined) throw notFoundError("The product");
  return view;
}
