import type { IActiveUsersCounter } from "./IActiveUsersCounter.ts";
import type { IListTenantProductsQuery } from "./IListTenantProductsQuery.ts";

/**
 * The tenant whose products to list, and the query.
 */
export interface IListTenantProductsArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** The validated query parameters. */
  readonly query: IListTenantProductsQuery;
  /** Counts the active users of an enabled product. */
  readonly countActiveUsers: IActiveUsersCounter;
}
