import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * The roles of an accepted invitation to give to its new user.
 */
export interface IGiveInvitedRolesArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** Role ids stored with the invitation. */
  readonly roleIds: readonly string[];
  /** The new user. */
  readonly userId: string;
}
