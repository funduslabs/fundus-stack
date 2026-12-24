import type { IActor } from "@fundusstack/core";

/**
 * Why everything somebody could still use in a tenant ends.
 */
export interface IEndTenantAccessArgs {
  /** Who does it, for the events. */
  readonly actor: IActor;
  /** The `reason` of the events. */
  readonly reason: string;
}
