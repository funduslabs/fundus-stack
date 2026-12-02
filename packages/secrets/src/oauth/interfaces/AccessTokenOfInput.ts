import type { AssociatedData } from "../../interfaces/AssociatedData.ts";
import type { OAuthGrant } from "./OAuthGrant.ts";
import type { OAuthGrantOwner } from "./OAuthGrantOwner.ts";

/**
 * A stored grant to read the access token of.
 */
export interface AccessTokenOfInput {
  /** The stored grant. */
  readonly grant: OAuthGrant;
  /** The person it belongs to. */
  readonly owner: OAuthGrantOwner;
  /** The connection row, as given to `completeAuthorization`. */
  readonly associatedData: AssociatedData;
}
