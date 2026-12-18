import type { ConnectionRow } from "./ConnectionRow.ts";
import type { OAuthGrant } from "./OAuthGrant.ts";
import type { OAuthGrantOwner } from "./OAuthGrantOwner.ts";

/**
 * A stored grant to move to the active key, for `reEncryptGrant`.
 */
export interface ReEncryptGrantInput {
  /** The stored grant. */
  readonly grant: OAuthGrant;
  /** The person it belongs to. */
  readonly owner: OAuthGrantOwner;
  /** The connection row, as given to `completeAuthorization`. */
  readonly associatedData: ConnectionRow;
}
