/**
 * A tenant the harness creates through `POST /tenants`.
 */
export interface HarnessTenantInput {
  /** The alias in the feature; also the tenant's name. */
  readonly alias: string;
  /** The slug, unique per scenario. */
  readonly slug: string;
  /** The full address of the tenant; `<slug>.<baseDomain>` when absent. */
  readonly host?: string;
  /** Address of the invited owner. */
  readonly ownerEmail: string;
  /** Whether the tenant requires MFA. */
  readonly isMfaRequired: boolean;
  /** When the demo ends; the tenant is no demo when absent. */
  readonly expiresAt?: string;
}
