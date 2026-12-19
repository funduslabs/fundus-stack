import type { ITenantProductView } from "../interfaces/ITenantProductView.ts";

/**
 * The cursor value of a product of a tenant for a sort field: the English
 * name in lower case (`name`), or the slug (`id`).
 *
 * @param view - The product as the tenant has it.
 * @param field - The sort field: `name`, or any other for the slug.
 * @returns The value the cursor holds for the field.
 */
export function tenantProductSortValueOf(view: ITenantProductView, field: string): string {
  return field === "name"
    ? (view.product.manifest?.name.en ?? view.product.slug).toLowerCase()
    : view.product.slug;
}
