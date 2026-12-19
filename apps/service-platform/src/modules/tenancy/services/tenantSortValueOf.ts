import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantSortField } from "../interfaces/ITenantSortField.ts";

/**
 * The cursor value of a tenant for a sort field.
 *
 * @param tenant - The last tenant of a page.
 * @param field - The sort field the cursor continues.
 * @returns The value of that field as text; the id for an unknown field.
 */
export function tenantSortValueOf(tenant: ITenant, field: string): string {
  const values: Readonly<Record<string, string>> = {
    name: tenant.name,
    createdAt: tenant.createdAt.toISOString(),
    id: tenant.id,
  } satisfies Record<ITenantSortField, string>;
  return values[field] ?? tenant.id;
}
