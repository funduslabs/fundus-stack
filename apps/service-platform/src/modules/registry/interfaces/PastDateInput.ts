import type { LicenseDates } from "./LicenseDates.ts";

/**
 * What `pastDateOf` checks.
 */
export interface PastDateInput {
  /** The dates of the request. */
  readonly dates: LicenseDates;
  /** The moment of the request. */
  readonly now: Date;
}
