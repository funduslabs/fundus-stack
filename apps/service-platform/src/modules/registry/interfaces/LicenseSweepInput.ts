import type { License } from "./License.ts";

/**
 * What `licenseSweepOf` decides on.
 */
export interface LicenseSweepInput {
  /** The license as stored. */
  readonly license: License;
  /** The moment of the sweep. */
  readonly now: Date;
  /** Days the product keeps the data after expiry (`licensing.dataRetentionDays`). */
  readonly dataRetentionDays: number;
}
