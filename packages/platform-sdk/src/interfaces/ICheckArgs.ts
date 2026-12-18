import type { IConsistency } from "./IConsistency.ts";
import type { IPermissionCheck } from "./IPermissionCheck.ts";

/** Input of `authz.check`: one permission check. */
export interface ICheckArgs extends IPermissionCheck {
  /** Freshness of the answer; default `minimizeLatency`. */
  readonly consistency?: IConsistency;
}
