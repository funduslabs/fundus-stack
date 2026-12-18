import type { IActor } from "@fundusstack/core";

/**
 * Who started the final deletion of a tenant.
 */
export interface StartTenantPurgeInput {
  /** The operator, or the system when the platform repeats the event. */
  readonly actor: IActor;
}
