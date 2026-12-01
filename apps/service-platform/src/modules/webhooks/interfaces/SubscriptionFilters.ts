/**
 * The filters of `GET /webhook/subscriptions`; an empty list matches all.
 */
export interface SubscriptionFilters {
  /** `filter[status]`. */
  readonly statuses: readonly string[];
}
