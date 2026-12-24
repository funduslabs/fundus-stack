import type { ITenantsUpdateDocument } from "../interfaces/ITenantsUpdateDocument.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantChanges } from "../interfaces/ITenantChanges.ts";

/**
 * What an operator's `PATCH /tenants/{id}` changes in the tenant: `name`,
 * `status` and `expiresAt`, only where the value differs.
 *
 * @param tenant - The tenant before the change, compared with the request.
 * @param attributes - The attributes of the request document.
 * @returns The columns to write; empty when nothing differs.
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
    ...(attributes.expiresAt === undefined || Date.parse(attributes.expiresAt) === tenant.expiresAt?.getTime()
      ? {}
      : { expiresAt: new Date(attributes.expiresAt) }),
  };
}
