import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { TenantDataTable } from "../../../shared/database/interfaces/TenantDataTable.ts";

/**
 * The tenant to delete and the tables its rows are in.
 */
export interface DeleteConfirmedTenantInput {
  /** The tenant. */
  readonly tenantId: string;
  /** Every table with a `tenant_id`, in the order of the deletion. */
  readonly tables: readonly TenantDataTable[];
  /** The writes of access, passed in by the route or plugin. */
  readonly access: AccessOperations;
}
