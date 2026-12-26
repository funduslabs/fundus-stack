import { INSTALLATION_KEY_OWNER } from "@fundusstack/server-sdk/secrets";
import { OPERATOR_PARTITION } from "../constants/OPERATOR_PARTITION.ts";

/**
 * Whose data key encrypts the mails of a partition: the tenant's, or the
 * installation's for the operators, who belong to no tenant.
 *
 * @param tenantId - The tenant, or the operator partition.
 * @returns The owner of the key ring.
 */
export function mailKeyOwnerOf(tenantId: string): string {
  return tenantId === OPERATOR_PARTITION ? INSTALLATION_KEY_OWNER : tenantId;
}
