import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ProductSlugInput } from "../../../interfaces/ProductSlugInput.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { productViewsOf } from "./productViewsOf.ts";
import { usableProductsOf } from "./usableProductsOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one product of the installation, by slug, with whether it is enabled
 * for the organization. The owner and the admins see every product; everybody
 * else only a product they may use. An unknown product, or one the caller may
 * not see, is `404`: the answer is the same for both.
 */
export async function readProduct(context: RequestContext, input: ProductSlugInput): Promise<ProductView> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.view_directory" }));
  const views = await productViewsOf(context);
  const view = (await usableProductsOf(context, views)).find(
    (candidate) => candidate.product.slug === input.product,
  );
  if (view === undefined) throw toHttpError(notFoundError("The product"));
  return view;
}
