import type { IListRelationshipsQuery } from "./IListRelationshipsQuery.ts";

/**
 * The question of `GET /authz/relationships`.
 */
export interface IListTenantRelationshipsArgs {
  /** The validated query. */
  readonly query: IListRelationshipsQuery;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
