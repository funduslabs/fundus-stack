/**
 * The invitation mail to send.
 */
export interface ISendInvitationMailArgs {
  /** Invited address. */
  readonly to: string;
  /** Name of the organization. */
  readonly organizationName: string;
  /** Host of the organization, where the invitation is accepted. */
  readonly host: string;
  /** The token for the link. */
  readonly token: string;
}
