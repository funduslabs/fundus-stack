/**
 * Which deliveries to a test internal subscriber to look at.
 */
export interface SubscriberDeliveryQuery {
  /** Name of the internal subscriber. */
  readonly subscriber: string;
  /** Type of the delivered event. */
  readonly eventType: string;
  /** Ids of the tenants whose events count; the scenario's tenants and the operators when absent. */
  readonly tenantIds?: readonly string[];
}
