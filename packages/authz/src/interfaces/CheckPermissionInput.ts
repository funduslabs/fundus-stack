import type { Consistency } from "./Consistency.ts";
import type { PermissionCheck } from "./PermissionCheck.ts";

/**
 * Input of `checkPermission`: one check and its consistency.
 */
export interface CheckPermissionInput extends PermissionCheck {
  /** Freshness of the answer; `minimizeLatency` when absent. */
  readonly consistency?: Consistency;
}
