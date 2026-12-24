/**
 * An organization with a signed-in owner that a `Given` step creates.
 */
export interface OrganizationOwnerInput {
  /** The alias of the organization in the feature. */
  readonly alias: string;
  /** The alias of its owner. */
  readonly owner: string;
  /** Whether the organization requires MFA. */
  readonly isMfaRequired: boolean;
  /** When the demo ends; the organization is no demo when absent. */
  readonly expiresAt?: string;
  /** Whether the service the scenario started creates it, with that service's settings, instead of the shared one. */
  readonly isThroughOwnService?: boolean;
}
