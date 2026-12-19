import type { IListLocalModulesQuery } from "./IListLocalModulesQuery.ts";

/**
 * What `listLocalModulesHandler` reads from the request.
 */
export interface IListLocalModulesRequest {
  /** The validated query parameters. */
  readonly query: IListLocalModulesQuery;
}
