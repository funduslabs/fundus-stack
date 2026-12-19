import type { IDeleteRelationshipsQuery } from "./IDeleteRelationshipsQuery.ts";

/**
 * The filters of a product's relationship delete.
 */
export interface IDeleteProductRelationshipsArgs {
  /** The validated `filter[…]` parameters. */
  readonly query: IDeleteRelationshipsQuery;
}
