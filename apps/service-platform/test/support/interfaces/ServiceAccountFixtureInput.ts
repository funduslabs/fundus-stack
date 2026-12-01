/**
 * A service account a scenario creates through the API, with a token it
 * sends requests with.
 */
export interface ServiceAccountFixtureInput {
  /** Alias of the organization; its owner creates the account and owns it. */
  readonly tenant: string;
  /** Alias of the account: it becomes a principal, its id `{<alias>.id}`. */
  readonly alias: string;
  /** Permissions the owner gives it. */
  readonly permissions: readonly string[];
}
