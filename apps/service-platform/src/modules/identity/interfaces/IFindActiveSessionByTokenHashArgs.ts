/**
 * Names a session by the hash of its token.
 */
export interface IFindActiveSessionByTokenHashArgs {
  /** SHA-256 of the cookie's token. */
  readonly tokenHash: string;
  /** Now; expired sessions are not found. */
  readonly at: Date;
}
