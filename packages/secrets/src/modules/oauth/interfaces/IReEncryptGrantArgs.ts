import type { IConnectionRow } from "./IConnectionRow.ts";
import type { IOAuthGrant } from "./IOAuthGrant.ts";
import type { IOAuthGrantOwner } from "./IOAuthGrantOwner.ts";

/**
 * A stored grant to move to the active key, for `reEncryptGrant`.
 */
export interface IReEncryptGrantArgs {
  /** The stored grant. */
  readonly grant: IOAuthGrant;
  /** The person it belongs to. */
  readonly owner: IOAuthGrantOwner;
  /** The connection row, as given to `completeAuthorization`. */
  readonly associatedData: IConnectionRow;
}
