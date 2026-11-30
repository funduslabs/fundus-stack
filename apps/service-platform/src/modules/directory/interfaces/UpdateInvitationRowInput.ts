import type { InvitationChanges } from "./InvitationChanges.ts";

/**
 * A change of one invitation.
 */
export interface UpdateInvitationRowInput {
  /** Id of the invitation. */
  readonly invitationId: string;
  /** The columns to set. */
  readonly changes: InvitationChanges;
}
