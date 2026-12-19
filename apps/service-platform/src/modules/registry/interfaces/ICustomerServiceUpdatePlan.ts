import type { ICustomerServiceChanges } from "./ICustomerServiceChanges.ts";

/**
 * What an update document changes on a customer service.
 */
export interface ICustomerServiceUpdatePlan {
  /** The columns to set. */
  readonly changes: ICustomerServiceChanges;
  /** Names of the changed attributes, for `platform.customer_service.updated`. */
  readonly changed: readonly string[];
}
