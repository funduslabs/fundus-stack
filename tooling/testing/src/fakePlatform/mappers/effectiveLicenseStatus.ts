import type { FakeLicense } from "../interfaces/FakeLicense.ts";
import type { FakeLicenseStatus } from "../interfaces/FakeLicenseStatus.ts";
import { licenseEndOf } from "./licenseEndOf.ts";

/**
 * The status a license has now: a cancelled license whose `endsAt` has
 * passed is expired (ADR G-0012 §12.4).
 */
export function effectiveLicenseStatus(license: FakeLicense): FakeLicenseStatus {
  const endsAt = licenseEndOf(license);
  return endsAt !== null && Date.parse(endsAt) <= Date.now() ? "expired" : license.status;
}
