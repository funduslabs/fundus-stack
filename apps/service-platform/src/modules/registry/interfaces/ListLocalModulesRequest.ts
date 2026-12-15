import type { ListLocalModulesQuery } from "./ListLocalModulesQuery.ts";

/**
 * What `listLocalModulesHandler` reads from the request.
 */
export interface ListLocalModulesRequest {
  /** The validated query parameters. */
  readonly query: ListLocalModulesQuery;
}
