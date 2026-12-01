import type { ListAuthorizedResourcesQueryParameters } from "../../../generated/interfaces/ListAuthorizedResourcesQueryParameters.ts";

/**
 * The question of `GET /authz/resources`.
 */
export interface AuthorizedResourcesInput {
  /** The validated query. */
  readonly query: ListAuthorizedResourcesQueryParameters;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
