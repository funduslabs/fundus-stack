import type { ListSubjectResourcesQuery } from "./ListSubjectResourcesQuery.ts";

/**
 * The question of `GET /authz/subject-resources`.
 */
export interface ListedSubjectResourcesInput {
  /** The validated query. */
  readonly query: ListSubjectResourcesQuery;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
