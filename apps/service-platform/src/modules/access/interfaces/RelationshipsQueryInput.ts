import type { ListRelationshipsQuery } from "./ListRelationshipsQuery.ts";

/**
 * The question of `GET /authz/relationships`.
 */
export interface RelationshipsQueryInput {
  /** The validated query. */
  readonly query: ListRelationshipsQuery;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
