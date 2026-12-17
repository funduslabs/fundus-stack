/** The attributes of an invitation (`invitations`). */
export interface IInvitationAttributes {
  /** The address invited. */
  readonly email: string;
  /** Whether it is still open. */
  readonly status: "pending" | "accepted" | "expired" | "revoked";
  /** When its link stops working. */
  readonly expiresAt: string;
  /** When it was sent first. */
  readonly createdAt: string;
}
