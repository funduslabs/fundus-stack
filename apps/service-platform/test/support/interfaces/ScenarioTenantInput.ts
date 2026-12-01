/**
 * A tenant a `Given` step creates for the scenario.
 */
export interface ScenarioTenantInput {
  /** The alias in the feature. */
  readonly alias: string;
  /** Address of the invited owner. */
  readonly ownerEmail: string;
  /** Whether the tenant requires MFA. */
  readonly mfaRequired: boolean;
}
