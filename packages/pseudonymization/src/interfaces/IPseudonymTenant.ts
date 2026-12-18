/** A tenant. */
export interface IPseudonymTenant {
  /** The tenant, from the verified JWT or the verified platform event. */
  readonly tenantId: string;
}
