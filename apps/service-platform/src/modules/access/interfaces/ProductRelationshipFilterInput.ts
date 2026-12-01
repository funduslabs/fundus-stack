import type { DeleteRelationshipsQuery } from "./DeleteRelationshipsQuery.ts";

/**
 * The filters of a product's relationship delete.
 */
export interface ProductRelationshipFilterInput {
  /** The validated `filter[…]` parameters. */
  readonly query: DeleteRelationshipsQuery;
}
