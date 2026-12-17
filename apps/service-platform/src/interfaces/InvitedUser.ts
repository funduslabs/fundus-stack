import type { Invitation } from "./Invitation.ts";

/**
 * A created invitation and the token of its link, which is not stored.
 */
export interface InvitedUser {
  /** The stored invitation. */
  readonly invitation: Invitation;
  /** The token for the link; shown only in the mail. */
  readonly token: string;
}
