/**
 * The resources of a customer service in a tenant, of one kind or of every kind.
 */
export interface ICustomerResourcePrefixOfArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** Slug of the customer service, `x-…`. */
  readonly slug: string;
  /** Only this kind. */
  readonly kind?: string;
}
