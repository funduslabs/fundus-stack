/**
 * The acceptance of an invitation.
 */
export interface IMarkInvitationAcceptedArgs {
  /** Id of the invitation. */
  readonly invitationId: string;
  /** The user it created. */
  readonly userId: string;
  /** When it was accepted. */
  readonly at: Date;
}
