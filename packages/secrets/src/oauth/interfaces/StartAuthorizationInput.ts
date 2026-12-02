import type { OAuthClientCredentials } from "./OAuthClientCredentials.ts";
import type { OAuthGrantOwner } from "./OAuthGrantOwner.ts";
import type { OAuthTarget } from "./OAuthTarget.ts";

/**
 * What `startAuthorization` needs to send a person to the target.
 */
export interface StartAuthorizationInput {
  /** The discovered target. */
  readonly target: OAuthTarget;
  /** The product's client at the target. */
  readonly client: OAuthClientCredentials;
  /** The person who starts the connection. */
  readonly owner: OAuthGrantOwner;
  /** The product's callback URL, registered with the client. */
  readonly redirectUri: string;
  /** Scopes to request; default the target's. */
  readonly scopes?: readonly string[];
  /** A value of the product's own, such as the connection id, returned by `readAuthorizationState`. */
  readonly context?: string;
}
