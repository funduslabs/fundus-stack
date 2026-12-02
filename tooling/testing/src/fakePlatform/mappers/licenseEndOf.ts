import type { FakeLicense } from "../interfaces/FakeLicense.ts";

/** How long a cancelled license keeps access, in milliseconds: 30 days. */
const CANCELLED_ACCESS_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * `endsAt` of a license: 30 days after it was cancelled, otherwise none.
 */
export function licenseEndOf(license: FakeLicense): string | null {
  return license.status === "cancelled"
    ? new Date(Date.parse(license.updatedAt) + CANCELLED_ACCESS_MS).toISOString()
    : null;
}
