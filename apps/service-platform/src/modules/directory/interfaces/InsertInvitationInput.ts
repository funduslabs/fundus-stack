/**
 * A new invitation.
 */
export interface InsertInvitationInput {
  /** Id, `inv_…`. */
  readonly id: string;
  /** Invited address, lower case. */
  readonly email: string;
  /** Hash of the token in the link. */
  readonly tokenHash: string;
  /** Built-in roles given on acceptance. */
  readonly roles: readonly string[];
  /** Teams joined on acceptance. */
  readonly teams: readonly string[];
  /** The inviting user; null for the owner invitation of an operator. */
  readonly invitedBy: string | null;
  /** Until when it can be accepted. */
  readonly expiresAt: Date;
}
