/**
 * An invitation to accept on the tenant host.
 */
export interface AcceptInvitationInput {
  /** The token from the invitation link. */
  readonly token: string;
  /** Name the new user chose. */
  readonly displayName: string;
}
