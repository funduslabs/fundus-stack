import type { IAssociatedData } from "@fundusstack/secrets";

/**
 * What the encrypted HMAC key of a tenant is bound to.
 *
 * @param tenantId - The tenant.
 * @returns The associated data.
 */
export function hmacKeyBindingOf(tenantId: string): IAssociatedData {
  return { tenantId, record: "secrets_hmac_key", id: tenantId };
}
