import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";

/**
 * The roles of an accepted invitation to give to its new user.
 */
export interface InvitedRolesInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** Role ids stored with the invitation. */
  readonly roleIds: readonly string[];
  /** The new user. */
  readonly userId: string;
}
