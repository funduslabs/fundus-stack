import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantSortField } from "../interfaces/ITenantSortField.ts";

/**
 * The cursor value of a tenant for a sort field.
 */
export function tenantSortValueOf(tenant: ITenant, field: string): string {
  const values: Readonly<Record<ITenantSortField, string>> = {
    name: tenant.name,
    createdAt: tenant.createdAt.toISOString(),
    id: tenant.id,
  };
  return values[field as ITenantSortField];
}
