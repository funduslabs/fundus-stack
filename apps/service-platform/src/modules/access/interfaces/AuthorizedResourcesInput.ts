import type { ListAuthorizedResourcesQuery } from "./ListAuthorizedResourcesQuery.ts";

/**
 * The question of `GET /authz/resources`.
 */
export interface AuthorizedResourcesInput {
  /** The validated query. */
  readonly query: ListAuthorizedResourcesQuery;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
