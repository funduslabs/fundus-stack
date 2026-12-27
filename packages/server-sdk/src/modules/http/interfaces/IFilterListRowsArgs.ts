import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IListRowsRequest } from "./IListRowsRequest.ts";

/**
 * What `filterListRows` needs to answer a `readListPage` request with only
 * the rows a check lets through.
 */
export interface IFilterListRowsArgs<TRow, TError> {
  /** The request of `readListPage`. */
  readonly request: IListRowsRequest;
  /** Reads the rows of the list without the check, filters applied, like a `readRows` of `readListPage`. */
  readonly readRows: (request: IListRowsRequest) => Promise<readonly TRow[]>;
  /** Per row read, in the same order, whether it belongs to the list (e.g. a bulk permission check). */
  readonly isKept: (rows: readonly TRow[]) => Promise<IResult<readonly boolean[], TError>>;
  /** The cursor value of a row for a sort field, as text, as `readListPage` takes it. */
  readonly valueOf: (row: TRow, field: string) => string;
  /** Most rows one chunk reads (and `isKept` checks); 1000 when absent, never fewer than the request's `limit`. */
  readonly maxChunkSize?: number;
}
