import type { TenantWorkInput } from "./TenantWorkInput.ts";

/** One version of a tenant's pseudonymization key, inside the product's tenant transaction. */
export interface PseudonymKeyInput extends TenantWorkInput {
  /** The key version, an integer of at least 1. */
  readonly version: number;
}
