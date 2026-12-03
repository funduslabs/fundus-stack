import type { FakeLicenseStatus } from "./FakeLicenseStatus.ts";

/**
 * An organisation's license of the product as `GET /organization/licenses`
 * reports it now, for building the platform's `license.*` events in tests.
 */
export interface FakeLicenseSummary {
  /** The license id (`lic_…`), `data.licenseId` of `license.*` events. */
  readonly id: string;
  /** The status it has now; a cancelled license past its end is `expired`. */
  readonly status: FakeLicenseStatus;
  /** When it expired; `null` while it has not. */
  readonly expiredAt: string | null;
  /** Until when the platform keeps the organisation's data: `expiredAt`, since the fake keeps none after expiry. */
  readonly dataRetainedUntil: string | null;
}
