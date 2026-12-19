/**
 * A resource type of a customer service, `<slug>/<kind>` (`x-invoices/invoice`).
 */
export interface ICustomerResourceType {
  /** Slug of the customer service, `x-…`. */
  readonly slug: string;
  /** The kind of resource, a name in snake case. */
  readonly kind: string;
}
