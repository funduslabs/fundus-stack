import { encodeCursor } from "../../../http/jsonApi/encodeCursor.ts";
import type { SortField } from "../../../http/jsonApi/interfaces/SortField.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import type { TenantSortField } from "../interfaces/TenantSortField.ts";

/**
 * The cursor of a tenant: its values of the sort fields, the id last.
 */
export function tenantCursorOf(sort: readonly SortField[], tenant: Tenant): string {
  const values: Readonly<Record<TenantSortField, unknown>> = {
    name: tenant.name,
    createdAt: tenant.createdAt.toISOString(),
    id: tenant.id,
  };
  return encodeCursor(sort.map((field) => values[field.field as TenantSortField]));
}
