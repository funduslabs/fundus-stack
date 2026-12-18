import type { IConsistency } from "./IConsistency.ts";
import type { IPermissionCheck } from "./IPermissionCheck.ts";

/**
 * Input of `checkPermission`: one check and its consistency.
 */
export interface ICheckPermissionArgs extends IPermissionCheck {
  /** Freshness of the answer; `minimizeLatency` when absent. */
  readonly consistency?: IConsistency;
}
