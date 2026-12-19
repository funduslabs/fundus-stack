import type { IProductView } from "../interfaces/IProductView.ts";

/**
 * The cursor value of a product for a sort field: the English name in lower case
 * (`name`), or the slug (`id`).
 */
export function productSortValueOf(view: IProductView, field: string): string {
  return field === "name"
    ? (view.product.manifest?.name.en ?? view.product.slug).toLowerCase()
    : view.product.slug;
}
