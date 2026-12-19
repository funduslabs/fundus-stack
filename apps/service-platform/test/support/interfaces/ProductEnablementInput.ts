/**
 * A product enabled or disabled for an organization in a `Given` step.
 */
export interface ProductEnablementInput {
  /** Alias of the organization. */
  readonly tenant: string;
  /** Product slug. */
  readonly product: string;
  /** Whether the product is enabled afterwards. */
  readonly isEnabled: boolean;
}
