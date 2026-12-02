/** One version of a tenant's pseudonymization key. */
export interface PseudonymKeyInput {
  /** The tenant. */
  readonly tenantId: string;
  /** The key version, an integer of at least 1. */
  readonly version: number;
}
