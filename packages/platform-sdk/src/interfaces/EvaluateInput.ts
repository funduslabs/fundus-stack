import type { Consistency } from "./Consistency.ts";
import type { PermissionCheck } from "./PermissionCheck.ts";

/** Input of `authz.evaluate`. */
export interface EvaluateInput {
  /** 1 to 500 checks. */
  readonly checks: readonly PermissionCheck[];
  /** Freshness of the answer; default `minimizeLatency`. */
  readonly consistency?: Consistency;
}
