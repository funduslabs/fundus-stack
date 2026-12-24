/**
 * A tenant a `Given` step creates for the scenario.
 */
export interface ScenarioTenantInput {
  /** The alias in the feature. */
  readonly alias: string;
  /** The full address of the tenant; `<slug>.<baseDomain>` when absent. */
  readonly host?: string;
  /** Address of the invited owner. */
  readonly ownerEmail: string;
  /** Whether the tenant requires MFA. */
  readonly isMfaRequired: boolean;
  /** When the demo ends; the tenant is no demo when absent. */
  readonly expiresAt?: string;
}
