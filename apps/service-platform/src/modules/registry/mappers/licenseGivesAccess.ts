import type { LicenseStatus } from "../interfaces/LicenseStatus.ts";

/**
 * Whether a license in this status gives access to its product: `trial`,
 * `active` and `cancelled` until its end (ADR G-0012 §12.5).
 */
export function licenseGivesAccess(status: LicenseStatus): boolean {
  return status === "trial" || status === "active" || status === "cancelled";
}
