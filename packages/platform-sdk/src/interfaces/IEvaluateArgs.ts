import type { IConsistency } from "./IConsistency.ts";
import type { IPermissionCheck } from "./IPermissionCheck.ts";

/** Input of `authz.evaluate`. */
export interface IEvaluateArgs {
  /** 1 to 500 checks. */
  readonly checks: readonly IPermissionCheck[];
  /** Freshness of the answer; default `minimizeLatency`. */
  readonly consistency?: IConsistency;
}
