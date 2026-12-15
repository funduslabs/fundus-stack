import type { CustomerServiceChanges } from "./CustomerServiceChanges.ts";

/**
 * What an update document changes on a customer service.
 */
export interface CustomerServiceUpdatePlan {
  /** The columns to set. */
  readonly changes: CustomerServiceChanges;
  /** Names of the changed attributes, for `platform.customer_service.updated`. */
  readonly changed: readonly string[];
}
