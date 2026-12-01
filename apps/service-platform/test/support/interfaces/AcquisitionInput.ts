/**
 * A product an organization acquires in a `Given` step.
 */
export interface AcquisitionInput {
  /** Alias of the principal who acquires it. */
  readonly principal: string;
  /** Alias of the organization. */
  readonly tenant: string;
  /** Product slug. */
  readonly product: string;
  /** Plan id; the product's default plan when absent. */
  readonly plan?: string;
}
