import type { IOAuthClientCredentials } from "./IOAuthClientCredentials.ts";
import type { IOAuthGrantOwner } from "./IOAuthGrantOwner.ts";
import type { IOAuthTarget } from "./IOAuthTarget.ts";

/**
 * What `startAuthorization` needs to send a person to the target.
 */
export interface IStartAuthorizationArgs {
  /** The discovered target. */
  readonly target: IOAuthTarget;
  /** The product's client at the target. */
  readonly client: IOAuthClientCredentials;
  /** The person who starts the connection. */
  readonly owner: IOAuthGrantOwner;
  /**
   * The product's callback URL, registered with the client. For a target
   * without `iss` in its responses (RFC 9207) it must be unique to that
   * target, e.g. carry the connection id, so a mixed-up callback is refused.
   */
  readonly redirectUri: string;
  /** A value only this browser session holds, e.g. a hash of the session id; the callback must present the same. */
  readonly sessionBinding: string;
  /** Scopes to request; default the target's. */
  readonly scopes?: readonly string[];
  /** A value of the product's own, such as the connection id, returned by `readAuthorizationState`. */
  readonly context?: string;
}
