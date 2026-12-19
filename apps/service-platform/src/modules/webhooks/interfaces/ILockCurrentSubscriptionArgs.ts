/**
 * A subscription a change names, and the version the caller last saw.
 */
export interface ILockCurrentSubscriptionArgs {
  /** Id of the subscription in the path. */
  readonly subscriptionId: string;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
