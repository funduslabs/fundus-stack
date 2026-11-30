import { hasTenantPermission, notFoundError } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ProductSlugInput } from "../interfaces/ProductSlugInput.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { productViewsOf } from "./productViewsOf.ts";

/**
 * Reads one product offered to the organization, by slug, with its
 * license. Members see it; an unknown product, or a caller who is no
 * member, is `404`.
 */
export async function readProduct(context: RequestContext, input: ProductSlugInput): Promise<ProductView> {
  const member = await hasTenantPermission(context, { permission: "member" });
  const view = member
    ? (await productViewsOf(context)).find((candidate) => candidate.product.slug === input.product)
    : undefined;
  if (view === undefined) throw notFoundError("The product");
  return view;
}
