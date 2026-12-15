import type { ListModulesQuery } from "./ListModulesQuery.ts";

/**
 * What `listModulesHandler` reads from the request.
 */
export interface ListModulesRequest {
  /** The validated query parameters. */
  readonly query: ListModulesQuery;
}
