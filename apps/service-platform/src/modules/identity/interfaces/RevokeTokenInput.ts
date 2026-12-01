import type { TokenHolder } from "./TokenHolder.ts";

/**
 * One token of a user or service account to revoke.
 */
export interface RevokeTokenInput {
  /** The user or service account of the path. */
  readonly holder: TokenHolder;
  /** Id of the token of the path. */
  readonly tokenId: string;
}
