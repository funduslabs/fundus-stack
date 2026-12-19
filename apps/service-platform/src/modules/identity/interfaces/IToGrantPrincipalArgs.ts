import type { IGrant } from "./IGrant.ts";

/**
 * The user behind a grant's token, as a principal.
 */
export interface IToGrantPrincipalArgs {
  /** The grant. */
  readonly grant: IGrant;
  /** Id of the token. */
  readonly tokenId: string;
  /** The user's mail address. */
  readonly email: string;
}
