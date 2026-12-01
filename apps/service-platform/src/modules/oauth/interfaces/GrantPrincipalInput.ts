import type { Grant } from "./Grant.ts";

/**
 * The user behind a grant's token, as a principal.
 */
export interface GrantPrincipalInput {
  /** The grant. */
  readonly grant: Grant;
  /** Id of the token. */
  readonly tokenId: string;
  /** The user's mail address. */
  readonly email: string;
}
