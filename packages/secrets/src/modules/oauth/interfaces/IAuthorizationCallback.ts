/**
 * The parameters of an authorization callback (RFC 6749 §4.1.2, RFC 9207):
 * a state, and either a code or an error.
 */
export interface IAuthorizationCallback {
  /** The state the authorization started with. */
  readonly state: string;
  /** The authorization code; absent with an error. */
  readonly code: string | undefined;
  /** The error code; absent with a code. */
  readonly error: string | undefined;
  /** The issuer the server names (RFC 9207). */
  readonly iss: string | undefined;
}
