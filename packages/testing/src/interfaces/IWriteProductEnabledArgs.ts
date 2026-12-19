/** Which organisation has the product enabled or not, for `writeProductEnabled`. */
export interface IWriteProductEnabledArgs {
  /** The organisation. */
  readonly tenantId: string;
  /** The slug of the product. */
  readonly slug: string;
  /** The namespace of the product's definitions. */
  readonly namespace: string;
  /** Whether the product is enabled. */
  readonly isEnabled: boolean;
}
