import type { FakeLicense } from "../interfaces/FakeLicense.ts";
import { effectiveLicenseStatus } from "./effectiveLicenseStatus.ts";
import { licenseEndOf } from "./licenseEndOf.ts";

/**
 * When a license expired: when it was set to `expired`, or the `endsAt` of
 * a cancelled license that has passed; `null` while it has not expired.
 */
export function licenseExpiryOf(license: FakeLicense): string | null {
  if (effectiveLicenseStatus(license) !== "expired") return null;
  return license.expiredAt ?? licenseEndOf(license);
}
