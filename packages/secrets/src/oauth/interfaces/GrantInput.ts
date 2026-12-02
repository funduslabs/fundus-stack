import type { AssociatedData } from "../../interfaces/AssociatedData.ts";
import type { OAuthClientCredentials } from "./OAuthClientCredentials.ts";
import type { OAuthGrant } from "./OAuthGrant.ts";
import type { OAuthGrantOwner } from "./OAuthGrantOwner.ts";
import type { OAuthTarget } from "./OAuthTarget.ts";

/**
 * A stored grant and what it is bound to, for `refreshGrant` and `revokeGrant`.
 */
export interface GrantInput {
  /** The target that issued it. */
  readonly target: OAuthTarget;
  /** The client it was issued to. */
  readonly client: OAuthClientCredentials;
  /** The stored grant. */
  readonly grant: OAuthGrant;
  /** The person it belongs to. */
  readonly owner: OAuthGrantOwner;
  /** The connection row, as given to `completeAuthorization`. */
  readonly associatedData: AssociatedData;
  /** Cancels the request. */
  readonly signal?: AbortSignal;
}
