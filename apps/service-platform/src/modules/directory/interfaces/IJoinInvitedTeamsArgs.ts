import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * A user created by an accepted invitation, inside the transaction of the
 * acceptance.
 */
export interface IJoinInvitedTeamsArgs {
  /** The open transaction. */
  readonly transaction: ITenantTransaction;
  /** The accepted invitation. */
  readonly invitation: IInvitation;
  /** The new user. */
  readonly user: IUser;
}
