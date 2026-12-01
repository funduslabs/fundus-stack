import type { Token } from "./Token.ts";

/**
 * The stored change of one token.
 */
export interface UpdateTokenInput {
  /** Id of the token. */
  readonly tokenId: string;
  /** What to set. */
  readonly changes: Partial<Pick<Token, "lastUsedAt" | "revokedAt">>;
}
