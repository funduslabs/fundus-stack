/** A tenant. */
export interface PseudonymTenantInput {
  /** The tenant, from the verified JWT or the verified platform event. */
  readonly tenantId: string;
}
