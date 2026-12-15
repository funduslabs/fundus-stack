/**
 * A client secret a scenario creates through the API for a service account
 * and then signs in with.
 */
export interface CredentialFixtureInput {
  /** Alias of the principal that creates it, with its session. */
  readonly creator: string;
  /** Alias of the organization. */
  readonly tenant: string;
  /** Alias of the service account; `{<alias>.id}` is its id. */
  readonly alias: string;
}
