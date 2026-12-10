/**
 * A license an operator gives an organization in a `Given` step.
 */
export interface LicenseGrantInput {
  /** Alias of the organization. */
  readonly tenant: string;
  /** Product slug. */
  readonly product: string;
  /** Plan id; the product's default plan when absent. */
  readonly plan?: string;
  /** A trial until then; an active license when absent. */
  readonly trialEndsAt?: string;
}
