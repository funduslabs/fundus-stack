import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { TenantSortField } from "../interfaces/TenantSortField.ts";

/**
 * The cursor value of a tenant for a sort field.
 */
export function tenantSortValueOf(tenant: Tenant, field: string): string {
  const values: Readonly<Record<TenantSortField, string>> = {
    name: tenant.name,
    createdAt: tenant.createdAt.toISOString(),
    id: tenant.id,
  };
  return values[field as TenantSortField];
}
