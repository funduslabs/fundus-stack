import type { AssociatedData } from "../../interfaces/AssociatedData.ts";
import type { OAuthClientCredentials } from "./OAuthClientCredentials.ts";
import type { OAuthGrantOwner } from "./OAuthGrantOwner.ts";
import type { OAuthTarget } from "./OAuthTarget.ts";

/**
 * The callback of an authorization and what it is checked against.
 */
export interface CompleteAuthorizationInput {
  /** The target the authorization was started for. */
  readonly target: OAuthTarget;
  /** The client it was started with. */
  readonly client: OAuthClientCredentials;
  /** The signed-in person; must be the one who started. */
  readonly owner: OAuthGrantOwner;
  /** The callback's query parameters (`code`, `state`, `iss` or `error`). */
  readonly parameters: Readonly<Record<string, unknown>>;
  /** The connection row the tokens are bound to, e.g. `{ record: "connection", id }`. */
  readonly associatedData: AssociatedData;
  /** Cancels the exchange. */
  readonly signal?: AbortSignal;
}
