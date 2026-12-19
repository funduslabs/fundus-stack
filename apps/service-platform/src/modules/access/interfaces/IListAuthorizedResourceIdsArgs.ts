import type { IListAuthorizedResourcesQuery } from "./IListAuthorizedResourcesQuery.ts";

/**
 * The question of `GET /authz/resources`.
 */
export interface IListAuthorizedResourceIdsArgs {
  /** The validated query. */
  readonly query: IListAuthorizedResourcesQuery;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
