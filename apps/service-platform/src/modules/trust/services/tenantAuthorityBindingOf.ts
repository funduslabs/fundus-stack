import type { IAssociatedData } from "@fundusstack/server-sdk/secrets";

/**
 * What the encrypted key of a tenant's authority is bound to: the tenant and its row.
 *
 * @param tenantId - The tenant that owns the authority, also the id of its row.
 * @returns The associated data of the encryption.
 */
export function tenantAuthorityBindingOf(tenantId: string): IAssociatedData {
  return { tenantId, record: "trust_tenant_authority", id: tenantId };
}
