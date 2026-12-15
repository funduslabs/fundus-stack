/**
 * An access token a service account gets with `client_credentials` and
 * then sends requests with.
 */
export interface AccessTokenFixtureInput {
  /** Alias of the organization. */
  readonly tenant: string;
  /** Alias of the service account: `{<alias>.id}` and `{<alias>.secret}` are its client. */
  readonly alias: string;
  /** The receiver the token is for: `platform` or a product slug. */
  readonly audience: string;
  /** Alias of the principal that sends the token; `{<as>.token}` is remembered. */
  readonly as: string;
}
