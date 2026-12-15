import type { ListCustomerModulesQuery } from "./ListCustomerModulesQuery.ts";

/**
 * What `listCustomerModulesHandler` reads from the request.
 */
export interface ListCustomerModulesRequest {
  /** The validated query parameters. */
  readonly query: ListCustomerModulesQuery;
}
