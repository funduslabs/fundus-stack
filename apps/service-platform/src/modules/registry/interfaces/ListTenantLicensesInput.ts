import type { ListTenantLicensesQuery } from "./ListTenantLicensesQuery.ts";

/**
 * What an operator lists of a tenant's licenses.
 */
export interface ListTenantLicensesInput {
  /** The tenant, `ten_…`. */
  readonly tenantId: string;
  /** Paging, sorting and filters of the request. */
  readonly query: ListTenantLicensesQuery;
}
