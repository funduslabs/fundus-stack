import type { CustomerServiceChanges } from "./CustomerServiceChanges.ts";

/**
 * Changes to write to one customer service.
 */
export interface CustomerServiceChangesInput {
  /** Id of the customer service. */
  readonly customerServiceId: string;
  /** The columns to set; `updated_at` is set too. */
  readonly changes: CustomerServiceChanges;
}
