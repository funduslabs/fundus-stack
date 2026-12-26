import type { ITenantWork } from "./ITenantWork.ts";

/** One version of a tenant's pseudonymization key, inside the product's tenant transaction. */
export interface IPseudonymKey extends ITenantWork {
  /** The key version, an integer of at least 1. */
  readonly version: number;
}
