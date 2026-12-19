import type { IListSubjectResourcesQuery } from "./IListSubjectResourcesQuery.ts";

/**
 * The question of `GET /authz/subject-resources`.
 */
export interface IListSubjectResourceIdsArgs {
  /** The validated query. */
  readonly query: IListSubjectResourcesQuery;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
