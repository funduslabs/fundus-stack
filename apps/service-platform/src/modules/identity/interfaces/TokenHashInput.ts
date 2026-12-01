/**
 * The hash of a bearer token to look up, at a moment.
 */
export interface TokenHashInput {
  /** SHA-256 of the token (`hashToken`). */
  readonly tokenHash: string;
  /** Tokens that expired by then are not found. */
  readonly at: Date;
}
