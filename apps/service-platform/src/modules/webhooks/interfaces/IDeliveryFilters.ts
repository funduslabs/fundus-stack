/**
 * The filters of `GET /webhook-deliveries`; an empty list matches all.
 */
export interface IDeliveryFilters {
  /** `filter[subscription]`. */
  readonly subscriptionIds: readonly string[];
  /** `filter[status]`. */
  readonly statuses: readonly string[];
  /** `filter[eventType]`. */
  readonly eventTypes: readonly string[];
  /** Only deliveries created after this moment (the retention). */
  readonly createdAfter: Date;
}
