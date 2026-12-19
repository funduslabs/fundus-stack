import type { ITenantProductView } from "../interfaces/ITenantProductView.ts";

/**
 * The cursor value of a product of a tenant for a sort field: the English
 * name in lower case (`name`), or the slug (`id`).
 */
export function tenantProductSortValueOf(view: ITenantProductView, field: string): string {
  return field === "name"
    ? (view.product.manifest?.name.en ?? view.product.slug).toLowerCase()
    : view.product.slug;
}
