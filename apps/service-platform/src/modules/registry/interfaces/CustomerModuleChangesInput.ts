import type { CustomerModuleChanges } from "./CustomerModuleChanges.ts";

/**
 * Changes to write to one customer module.
 */
export interface CustomerModuleChangesInput {
  /** Id of the customer module. */
  readonly customerModuleId: string;
  /** The columns to set; `updated_at` is set too. */
  readonly changes: CustomerModuleChanges;
}
