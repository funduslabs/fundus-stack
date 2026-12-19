/** A change an operator makes to a product of a tenant. */
export interface ProductChangeInput {
  /** Alias of the signed-in operator. */
  readonly operator: string;
  /** Alias of the scenario's tenant. */
  readonly tenant: string;
  /** Slug of the product. */
  readonly product: string;
  /** The attributes of the request document. */
  readonly attributes: { readonly isEnabled?: boolean; readonly dataStatus?: string };
}
