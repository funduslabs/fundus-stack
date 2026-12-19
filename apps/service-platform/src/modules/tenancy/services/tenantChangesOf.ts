import type { ITenantsUpdateDocument } from "../interfaces/ITenantsUpdateDocument.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantChanges } from "../interfaces/ITenantChanges.ts";

/**
 * What an operator's `PATCH /tenants/{id}` changes in the tenant: `name`
 * and `status`, only where the value differs.
 */
export function tenantChangesOf(
  tenant: ITenant,
  attributes: ITenantsUpdateDocument["data"]["attributes"],
): ITenantChanges {
  return {
    ...(attributes.name === undefined || attributes.name === tenant.name ? {} : { name: attributes.name }),
    ...(attributes.status === undefined || attributes.status === tenant.status
      ? {}
      : { status: attributes.status }),
  };
}
