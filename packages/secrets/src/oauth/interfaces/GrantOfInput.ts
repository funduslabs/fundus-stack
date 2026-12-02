import type { AssociatedData } from "../../interfaces/AssociatedData.ts";
import type { OAuthGrant } from "./OAuthGrant.ts";
import type { OAuthGrantOwner } from "./OAuthGrantOwner.ts";
import type { TokenResponse } from "./TokenResponse.ts";

/**
 * A token response to turn into an encrypted grant.
 */
export interface GrantOfInput {
  /** The checked token response. */
  readonly tokens: TokenResponse;
  /** Issuer of the tokens. */
  readonly issuer: string;
  /** Client the tokens were issued to. */
  readonly clientId: string;
  /** The person. */
  readonly owner: OAuthGrantOwner;
  /** The connection row. */
  readonly associatedData: AssociatedData;
  /** The grant being refreshed; its refresh token and scopes stay when the response has none. */
  readonly previous?: OAuthGrant;
}
