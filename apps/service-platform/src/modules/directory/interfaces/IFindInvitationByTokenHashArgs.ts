/**
 * Names a record by the hash of its token.
 */
export interface IFindInvitationByTokenHashArgs {
  /** SHA-256 of the token. */
  readonly tokenHash: string;
}
