/** A user being deleted, with the address it had until now. */
export interface IPseudonymiseInvitationRowsArgs {
  /** The id of the user: finds the invitation it accepted and makes the replacement address. */
  readonly userId: string;
  /** The address the user had, which finds the earlier invitations to it. */
  readonly email: string;
}
