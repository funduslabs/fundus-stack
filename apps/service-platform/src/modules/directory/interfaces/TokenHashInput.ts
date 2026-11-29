/**
 * Names a record by the hash of its token.
 */
export interface TokenHashInput {
  /** SHA-256 of the token. */
  readonly tokenHash: string;
}
