import type { IConsistency } from "./IConsistency.ts";
import type { IPermissionCheck } from "./IPermissionCheck.ts";

/**
 * Input of `checkBulkPermissions`: many checks answered at one revision.
 */
export interface ICheckBulkPermissionsArgs {
  /** The checks, answered in this order. */
  readonly checks: readonly IPermissionCheck[];
  /** Freshness of the answers; `minimizeLatency` when absent. */
  readonly consistency?: IConsistency;
}
