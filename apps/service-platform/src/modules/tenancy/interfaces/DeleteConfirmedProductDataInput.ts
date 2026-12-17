/** A product of a tenant whose data is to be deleted for good. */
export interface DeleteConfirmedProductDataInput {
  /** The tenant. */
  readonly tenantId: string;
  /** Slug of the product. */
  readonly product: string;
}
