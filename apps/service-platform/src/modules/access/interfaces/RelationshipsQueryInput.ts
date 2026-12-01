import type { ListRelationshipsQueryParameters } from "../../../generated/interfaces/ListRelationshipsQueryParameters.ts";

/**
 * The question of `GET /authz/relationships`.
 */
export interface RelationshipsQueryInput {
  /** The validated query. */
  readonly query: ListRelationshipsQueryParameters;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
