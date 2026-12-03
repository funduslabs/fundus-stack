import type { FakeLicenseStatus } from "./FakeLicenseStatus.ts";

/**
 * An organisation's license of the product, as `GET /organization/licenses` lists it.
 */
export interface FakeLicense {
  /** The license id (`lic_…`). */
  readonly id: string;
  /** The status. */
  status: FakeLicenseStatus;
  /** When it was created (RFC 3339). */
  readonly createdAt: string;
  /** When it last changed (RFC 3339). */
  updatedAt: string;
  /** When it was set to `expired` (RFC 3339); `null` otherwise. */
  expiredAt: string | null;
}
