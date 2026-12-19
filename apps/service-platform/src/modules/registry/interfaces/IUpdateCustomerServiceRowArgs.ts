import type { ICustomerServiceChanges } from "./ICustomerServiceChanges.ts";

/**
 * Changes to write to one customer service.
 */
export interface IUpdateCustomerServiceRowArgs {
  /** Id of the customer service. */
  readonly customerServiceId: string;
  /** The columns to set; `updated_at` is set too. */
  readonly changes: ICustomerServiceChanges;
}
