import type { IActor } from "@fundusstack/platform-sdk/core";

/**
 * Who started the final deletion of a tenant.
 */
export interface IStartTenantPurgeArgs {
  /** The operator, or the system when the platform repeats the event. */
  readonly actor: IActor;
}
