import type { ICustomerModuleChanges } from "./ICustomerModuleChanges.ts";

/**
 * Changes to write to one customer module.
 */
export interface IUpdateCustomerModuleRowArgs {
  /** Id of the customer module. */
  readonly customerModuleId: string;
  /** The columns to set; `updated_at` is set too. */
  readonly changes: ICustomerModuleChanges;
}
