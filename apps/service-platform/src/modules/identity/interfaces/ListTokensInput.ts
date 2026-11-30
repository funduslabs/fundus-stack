import type { ListQuery } from "../../../http/jsonApi/interfaces/ListQuery.ts";
import type { TokenHolder } from "./TokenHolder.ts";

/**
 * A page of the tokens of a user or service account to list.
 */
export interface ListTokensInput {
  /** The user or service account of the path. */
  readonly holder: TokenHolder;
  /** The validated query: paging, sort and sparse fieldsets. */
  readonly query: ListQuery;
}
