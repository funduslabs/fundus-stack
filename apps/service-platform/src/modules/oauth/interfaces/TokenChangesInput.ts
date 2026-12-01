import type { OAuthToken } from "./OAuthToken.ts";

/**
 * A token to mark as rotated or revoked.
 */
export interface TokenChangesInput {
  /** Id of the token. */
  readonly tokenId: string;
  /** The timestamps to set. */
  readonly changes: Partial<Pick<OAuthToken, "rotatedAt" | "revokedAt">>;
}
