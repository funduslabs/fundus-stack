import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantChanges } from "./ITenantChanges.ts";

/**
 * A change of a tenant that its transaction has locked and checked.
 */
export interface IApplyTenantChangesArgs {
  /** Who makes the change, for the events. */
  readonly actor: IActor;
  /** The tenant before the change. */
  readonly current: ITenant;
  /** What was asked for, only where the value differs; the event names these. */
  readonly changes: ITenantChanges;
  /** What the change brings besides it, which the event does not name. */
  readonly columns?: ITenantChanges;
}
