import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IListQuery } from "./IListQuery.ts";
import type { IListRowsRequest } from "./IListRowsRequest.ts";
import type { IRequestError } from "./IRequestError.ts";
import type { ISortField } from "./ISortField.ts";

/**
 * What `readListPage` needs to read one page of a list.
 */
export interface IReadListPageArgs<TRow> {
  /** The validated query (`page[…]`, `sort`). */
  readonly query: IListQuery;
  /** Fields the operation documents for `sort`. */
  readonly sortable: readonly string[];
  /** Order when the request sets none (the id is added last either way). */
  readonly defaultSort: readonly ISortField[];
  /** Sort fields whose cursor values are timestamps (ISO 8601, or `-infinity` for none). */
  readonly timestampFields: readonly string[];
  /**
   * Reads the rows from the repository, filters applied; a result when
   * reading can fail with an error of the request (e.g. `filterListRows`).
   */
  readonly readRows: (
    request: IListRowsRequest,
  ) => Promise<readonly TRow[] | IResult<readonly TRow[], IRequestError>>;
  /** The cursor value of a row for a sort field, as text. */
  readonly valueOf: (row: TRow, field: string) => string;
}
