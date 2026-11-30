/**
 * A token a scenario creates through the API and then sends requests with.
 */
export interface TokenFixtureInput {
  /** Alias of the principal that creates it, with its session. */
  readonly creator: string;
  /** Alias of the organization. */
  readonly tenant: string;
  /** `users/<id>` or `service-accounts/<id>`: whose token it is. */
  readonly holderPath: string;
  /** Alias the token is sent as: a principal; `{<alias>.token}` and `{<alias>.tokenId}` are remembered. */
  readonly alias: string;
}
