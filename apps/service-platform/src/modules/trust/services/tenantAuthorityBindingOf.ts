import type { AssociatedData } from "@fundusstack/secrets";

/** What the encrypted key of a tenant's authority is bound to: the tenant and its row. */
export function tenantAuthorityBindingOf(tenantId: string): AssociatedData {
  return { tenantId, record: "trust_tenant_authority", id: tenantId };
}
