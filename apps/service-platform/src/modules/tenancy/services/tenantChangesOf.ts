import type { TenantsUpdateDocument } from "../../../generated/interfaces/TenantsUpdateDocument.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import type { TenantChanges } from "../interfaces/TenantChanges.ts";

/**
 * What an operator's `PATCH /tenants/{id}` changes in the tenant: `name`
 * and `status`, only where the value differs.
 */
export function tenantChangesOf(
  tenant: Tenant,
  attributes: TenantsUpdateDocument["data"]["attributes"],
): TenantChanges {
  return {
    ...(attributes.name === undefined || attributes.name === tenant.name ? {} : { name: attributes.name }),
    ...(attributes.status === undefined || attributes.status === tenant.status
      ? {}
      : { status: attributes.status }),
  };
}
