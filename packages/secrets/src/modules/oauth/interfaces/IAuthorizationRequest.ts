/**
 * Where `startAuthorization` sends the person.
 */
export interface IAuthorizationRequest {
  /** The authorization URL; redirect the person's browser to it. */
  readonly url: string;
  /** The `state` in the URL: encrypted, bound to the person, holding the PKCE verifier. */
  readonly state: string;
  /** Id of this authorization; `consumeState` gets it once on the callback. */
  readonly id: string;
  /** When the state stops being accepted. */
  readonly expiresAt: Date;
}
