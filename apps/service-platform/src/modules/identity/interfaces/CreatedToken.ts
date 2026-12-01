import type { Token } from "./Token.ts";

/**
 * A new token and its secret, which is shown this once.
 */
export interface CreatedToken {
  /** The token as stored. */
  readonly token: Token;
  /** The bearer token itself. */
  readonly secret: string;
}
