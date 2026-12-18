import type { IAssociatedData } from "@fundusstack/secrets";

/** What the encrypted key of a tenant's authority is bound to: the tenant and its row. */
export function tenantAuthorityBindingOf(tenantId: string): IAssociatedData {
  return { tenantId, record: "trust_tenant_authority", id: tenantId };
}
