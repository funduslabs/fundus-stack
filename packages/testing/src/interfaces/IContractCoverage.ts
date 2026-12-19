/**
 * The result of `checkContractCoverage`.
 */
export interface IContractCoverage {
  /** Tenant resource operations no two-tenant probe called. */
  readonly unprobedOperations: readonly string[];
  /** Operations that declare events, answered `2xx`, and never wrote a declared event. */
  readonly operationsWithoutEvents: readonly string[];
  /** Operations whose declared events were checked and found. */
  readonly operationsWithEvents: readonly string[];
  /** Tenant resource operations probed across tenants. */
  readonly probedOperations: readonly string[];
}
