import type { IConnectionRow } from "./IConnectionRow.ts";
import type { IOAuthClientCredentials } from "./IOAuthClientCredentials.ts";
import type { IOAuthGrant } from "./IOAuthGrant.ts";
import type { IOAuthGrantOwner } from "./IOAuthGrantOwner.ts";
import type { IOAuthTarget } from "./IOAuthTarget.ts";

/**
 * A stored grant and what it is bound to, for `refreshGrant` and `revokeGrant`.
 */
export interface IGrantCall {
  /** The target that issued it. */
  readonly target: IOAuthTarget;
  /** The client it was issued to. */
  readonly client: IOAuthClientCredentials;
  /** The stored grant. */
  readonly grant: IOAuthGrant;
  /** The person it belongs to. */
  readonly owner: IOAuthGrantOwner;
  /** The connection row, as given to `completeAuthorization`. */
  readonly associatedData: IConnectionRow;
  /** Cancels the request. */
  readonly signal?: AbortSignal;
}
