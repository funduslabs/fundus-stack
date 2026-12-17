import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { User } from "../../../interfaces/User.ts";

/**
 * A user created by an accepted invitation, inside the transaction of the
 * acceptance.
 */
export interface JoinInvitedTeamsInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
  /** The accepted invitation. */
  readonly invitation: Invitation;
  /** The new user. */
  readonly user: User;
}
