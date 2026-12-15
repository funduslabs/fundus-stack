import type { ActiveUsersCounter } from "./ActiveUsersCounter.ts";
import type { ListTenantProductsQuery } from "./ListTenantProductsQuery.ts";

/**
 * The tenant whose products to list, and the query.
 */
export interface ListTenantProductsInput {
  /** The tenant. */
  readonly tenantId: string;
  /** The validated query parameters. */
  readonly query: ListTenantProductsQuery;
  /** Counts the active users of an enabled product. */
  readonly countActiveUsers: ActiveUsersCounter;
}
