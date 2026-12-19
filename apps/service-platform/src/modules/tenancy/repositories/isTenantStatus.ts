import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * Whether a `filter[status]` value is a status of tenants; other values
 * match no tenant.
 *
 * @param status - The value of the filter.
 * @returns Whether it is a status.
 */
export function isTenantStatus(status: string): status is ITenant["status"] {
  return ["setting_up", "active", "suspended", "deletion_due", "being_deleted"].includes(status);
}
