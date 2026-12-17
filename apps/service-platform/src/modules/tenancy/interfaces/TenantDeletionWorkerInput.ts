import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { TenantDataTable } from "../../../shared/database/interfaces/TenantDataTable.ts";

/**
 * What the worker of the final deletion of tenants needs.
 */
export interface TenantDeletionWorkerInput {
  /** Every table with a column `tenant_id`, in the order the deletion deletes its rows. */
  readonly tables: readonly TenantDataTable[];
  /** The writes of access, passed in by the plugin. */
  readonly access: AccessOperations;
}
