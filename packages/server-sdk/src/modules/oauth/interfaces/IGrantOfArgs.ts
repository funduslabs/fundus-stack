import type { IConnectionRow } from "./IConnectionRow.ts";
import type { IOAuthGrant } from "./IOAuthGrant.ts";
import type { IOAuthGrantOwner } from "./IOAuthGrantOwner.ts";
import type { ITokenResponse } from "./ITokenResponse.ts";

/**
 * A token response to turn into an encrypted grant.
 */
export interface IGrantOfArgs {
  /** The checked token response. */
  readonly tokens: ITokenResponse;
  /** Issuer of the tokens. */
  readonly issuer: string;
  /** Client the tokens were issued to. */
  readonly clientId: string;
  /** The person. */
  readonly owner: IOAuthGrantOwner;
  /** The connection row. */
  readonly associatedData: IConnectionRow;
  /** The grant being refreshed; its refresh token and scopes stay when the response has none. */
  readonly previous?: IOAuthGrant;
}
