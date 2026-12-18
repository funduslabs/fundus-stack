import type { IConnectionRow } from "./IConnectionRow.ts";
import type { IOAuthGrant } from "./IOAuthGrant.ts";
import type { IOAuthGrantOwner } from "./IOAuthGrantOwner.ts";

/**
 * A stored grant to read the access token of.
 */
export interface IAccessTokenOfArgs {
  /** The stored grant. */
  readonly grant: IOAuthGrant;
  /** The person it belongs to. */
  readonly owner: IOAuthGrantOwner;
  /** The connection row, as given to `completeAuthorization`. */
  readonly associatedData: IConnectionRow;
}
