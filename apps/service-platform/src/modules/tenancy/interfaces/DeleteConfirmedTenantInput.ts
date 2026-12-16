import type { TenantDataTable } from "../../../shared/database/index.ts";

/**
 * The tenant to delete and the tables its rows are in.
 */
export interface DeleteConfirmedTenantInput {
  /** The tenant. */
  readonly tenantId: string;
  /** Every table with a `tenant_id`, in the order of the deletion. */
  readonly tables: readonly TenantDataTable[];
}
