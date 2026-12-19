import type { ICustomerModuleChanges } from "./ICustomerModuleChanges.ts";

/**
 * What an update document changes on a customer module.
 */
export interface ICustomerModuleUpdatePlan {
  /** The columns to set. */
  readonly changes: ICustomerModuleChanges;
  /** Names of the changed attributes, for `platform.customer_module.updated`. */
  readonly changed: readonly string[];
}
