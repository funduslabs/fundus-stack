import type { Actor } from "@fundusstack/core";

/**
 * The tenant whose open owner invitation gets a new link, and who asks.
 */
export interface ReissueOwnerInvitationInput {
  /** The tenant. */
  readonly tenantId: string;
  /** The `actor` of the event. */
  readonly actor: Actor;
}
