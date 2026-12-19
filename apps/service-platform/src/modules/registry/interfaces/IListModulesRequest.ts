import type { IListModulesQuery } from "./IListModulesQuery.ts";

/**
 * What `listModulesHandler` reads from the request.
 */
export interface IListModulesRequest {
  /** The validated query parameters. */
  readonly query: IListModulesQuery;
}
