/**
 * A delegation a scenario creates through the API.
 */
export interface DelegationInput {
  /** Alias of the user who delegates. */
  readonly user: string;
  /** Slug of the service. */
  readonly service: string;
  /** Slugs of the receivers. */
  readonly receivers: readonly string[];
  /** Alias of the tenant. */
  readonly tenant: string;
}
