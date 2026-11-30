import type { ProductView } from "../interfaces/ProductView.ts";

/**
 * The cursor value of a product for a sort field: the name in lower case
 * (`name`), or the slug (`id`).
 */
export function productSortValueOf(view: ProductView, field: string): string {
  return field === "name"
    ? (view.product.manifest?.name ?? view.product.slug).toLowerCase()
    : view.product.slug;
}
