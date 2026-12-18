import type { ListQuery } from "./ListQuery.ts";
import type { ListRowsRequest } from "./ListRowsRequest.ts";
import type { SortField } from "./SortField.ts";

/**
 * What `readListPage` needs to read one page of a list.
 */
export interface ListPageInput<TRow> {
  /** The validated query (`page[…]`, `sort`). */
  readonly query: ListQuery;
  /** Fields the operation documents for `sort`. */
  readonly sortable: readonly string[];
  /** Order when the request sets none (the id is added last either way). */
  readonly defaultSort: readonly SortField[];
  /** Sort fields whose cursor values are timestamps (ISO 8601, or `-infinity` for none). */
  readonly timestampFields: readonly string[];
  /** Reads the rows from the repository, filters applied. */
  readonly readRows: (request: ListRowsRequest) => Promise<readonly TRow[]>;
  /** The cursor value of a row for a sort field, as text. */
  readonly valueOf: (row: TRow, field: string) => string;
}
