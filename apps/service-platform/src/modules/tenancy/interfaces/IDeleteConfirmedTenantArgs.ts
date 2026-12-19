import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ITenantDataTable } from "../../../interfaces/ITenantDataTable.ts";

/**
 * The tenant to delete and the tables its rows are in.
 */
export interface IDeleteConfirmedTenantArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** Every table with a `tenant_id`, in the order of the deletion. */
  readonly tables: readonly ITenantDataTable[];
  /** The writes of access, passed in by the route or plugin. */
  readonly access: IAccessOperations;
}
