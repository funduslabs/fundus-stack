import type { IInvitationChanges } from "./IInvitationChanges.ts";

/**
 * A change of one invitation.
 */
export interface IUpdateInvitationRowArgs {
  /** Id of the invitation. */
  readonly invitationId: string;
  /** The columns to set. */
  readonly changes: IInvitationChanges;
}
