import type { IOAuthToken } from "./IOAuthToken.ts";

/**
 * A token to mark as rotated or revoked.
 */
export interface IUpdateTokenRowArgs {
  /** Id of the token. */
  readonly tokenId: string;
  /** The timestamps to set. */
  readonly changes: Partial<Pick<IOAuthToken, "rotatedAt" | "revokedAt">>;
}
