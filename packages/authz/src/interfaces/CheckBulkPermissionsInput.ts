import type { Consistency } from "./Consistency.ts";
import type { PermissionCheck } from "./PermissionCheck.ts";

/**
 * Input of `checkBulkPermissions`: many checks answered at one revision.
 */
export interface CheckBulkPermissionsInput {
  /** The checks, answered in this order. */
  readonly checks: readonly PermissionCheck[];
  /** Freshness of the answers; `minimizeLatency` when absent. */
  readonly consistency?: Consistency;
}
