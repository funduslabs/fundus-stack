import type { IInvitation } from "./IInvitation.ts";

/**
 * A created invitation and the token of its link, which is not stored.
 */
export interface IInvitedUser {
  /** The stored invitation. */
  readonly invitation: IInvitation;
  /** The token for the link; shown only in the mail. */
  readonly token: string;
}
