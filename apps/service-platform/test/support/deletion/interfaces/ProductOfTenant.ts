/** A product of a tenant of the scenario. */
export interface ProductOfTenant {
  /** Slug of the product. */
  readonly product: string;
  /** Alias of the scenario's tenant. */
  readonly tenant: string;
}
