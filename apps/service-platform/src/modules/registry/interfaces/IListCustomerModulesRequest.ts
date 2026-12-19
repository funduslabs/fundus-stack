import type { IListCustomerModulesQuery } from "./IListCustomerModulesQuery.ts";

/**
 * What `listCustomerModulesHandler` reads from the request.
 */
export interface IListCustomerModulesRequest {
  /** The validated query parameters. */
  readonly query: IListCustomerModulesQuery;
}
