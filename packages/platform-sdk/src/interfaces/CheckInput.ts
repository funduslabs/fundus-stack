import type { Consistency } from "./Consistency.ts";
import type { PermissionCheck } from "./PermissionCheck.ts";

/** Input of `authz.check`: one permission check. */
export interface CheckInput extends PermissionCheck {
  /** Freshness of the answer; default `minimizeLatency`. */
  readonly consistency?: Consistency;
}
