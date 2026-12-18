import type { IActor } from "@fundusstack/core";

/**
 * Ends authorizations: deletes consents and revokes grants and their tokens.
 */
export interface EndAuthorizationsInput {
  /** Only this user's. */
  readonly userId?: string;
  /** Only this application's. */
  readonly applicationId?: string;
  /** Why (grant `revokedReason`, event `reason`). */
  readonly reason: string;
  /** Who. */
  readonly actor: IActor;
}
