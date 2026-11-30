import type { DeleteRelationshipsQueryParameters } from "../../../generated/interfaces/DeleteRelationshipsQueryParameters.ts";

/**
 * The filters of a product's relationship delete.
 */
export interface ProductRelationshipFilterInput {
  /** The validated `filter[…]` parameters. */
  readonly query: DeleteRelationshipsQueryParameters;
}
