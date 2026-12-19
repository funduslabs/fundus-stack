import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ITenantDataTable } from "../../../interfaces/ITenantDataTable.ts";

/**
 * What the worker of the final deletion of tenants needs.
 */
export interface IStartTenantDeletionWorkerArgs {
  /** Every table with a column `tenant_id`, in the order the deletion deletes its rows. */
  readonly tables: readonly ITenantDataTable[];
  /** The writes of access, passed in by the plugin. */
  readonly access: IAccessOperations;
}
