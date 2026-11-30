import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { License } from "./License.ts";
import type { LicenseSweep } from "./LicenseSweep.ts";

/**
 * A decided sweep of one license, inside its tenant's transaction.
 */
export interface ApplyLicenseSweepInput {
  /** The open transaction of the license's tenant. */
  readonly transaction: TenantTransaction;
  /** The license as locked. */
  readonly license: License;
  /** What the sweeper does with it. */
  readonly sweep: Exclude<LicenseSweep, { kind: "none" }>;
}
