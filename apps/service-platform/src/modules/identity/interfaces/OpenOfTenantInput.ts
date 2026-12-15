/**
 * What of a tenant is not revoked yet, up to a moment.
 */
export interface OpenOfTenantInput {
  /** Only what was created up to this moment. */
  readonly createdUntil: Date;
}
