/**
 * Which deliveries to a test product's webhook subscriber to look at.
 */
export interface ProductDeliveryQuery {
  /** Slug of the product. */
  readonly product: string;
  /** Type of the delivered event. */
  readonly eventType: string;
  /** Ids of the tenants whose events count; the scenario's tenants when absent. */
  readonly tenantIds?: readonly string[];
}
