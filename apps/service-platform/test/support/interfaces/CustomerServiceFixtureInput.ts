/**
 * A customer service a `Given` step registers, with the service account
 * that delivers its events.
 */
export interface CustomerServiceFixtureInput {
  /** Alias of the principal that registers it, with its session. */
  readonly creator: string;
  /** Alias of the organization. */
  readonly tenant: string;
  /** Slug of the customer service. */
  readonly slug: string;
  /** Alias of the service account; `{<alias>.id}` is its id. */
  readonly serviceAccount: string;
}
