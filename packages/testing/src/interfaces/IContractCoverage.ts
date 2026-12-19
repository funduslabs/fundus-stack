/**
 * The result of `checkContractCoverage`.
 */
export interface IContractCoverage {
  /** Tenant resource operations no two-tenant probe called. */
  readonly unprobedOperations: readonly string[];
  /** Tenant resource operations probed across tenants. */
  readonly probedOperations: readonly string[];
}
