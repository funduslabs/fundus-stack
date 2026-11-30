import type { License } from "../interfaces/License.ts";
import type { LicenseStatus } from "../interfaces/LicenseStatus.ts";

/**
 * The status a license shows at a moment: a trial past `trialEndsAt`, and
 * an active or cancelled license past `endsAt`, are `expired`; otherwise
 * the status as set.
 */
export function licenseStatusOf(license: License, now: Date): LicenseStatus {
  const passed = (at: Date | null): boolean => at !== null && at.getTime() <= now.getTime();
  if (license.status === "trial" && passed(license.trialEndsAt)) return "expired";
  if ((license.status === "active" || license.status === "cancelled") && passed(license.endsAt))
    return "expired";
  return license.status;
}
