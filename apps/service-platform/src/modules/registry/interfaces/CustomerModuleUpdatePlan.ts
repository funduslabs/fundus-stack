import type { CustomerModuleChanges } from "./CustomerModuleChanges.ts";

/**
 * What an update document changes on a customer module.
 */
export interface CustomerModuleUpdatePlan {
  /** The columns to set. */
  readonly changes: CustomerModuleChanges;
  /** Names of the changed attributes, for `platform.customer_module.updated`. */
  readonly changed: readonly string[];
}
