/**
 * What a valid `state` names, so the product can load the connection
 * before `completeAuthorization`.
 */
export interface AuthorizationState {
  /** Issuer of the target's authorization server. */
  readonly issuer: string;
  /** The client the authorization was started with. */
  readonly clientId: string;
  /** The value the product passed to `startAuthorization`. */
  readonly context?: string;
}
