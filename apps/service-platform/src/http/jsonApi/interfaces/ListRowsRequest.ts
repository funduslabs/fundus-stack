import type { SortField } from "./SortField.ts";

/**
 * Which rows of a list `readListPage` asks the repository for: in this
 * order (the id last), after the cursor values, at most `limit`.
 */
export interface ListRowsRequest {
  /** Sort fields in reading order, the id last; reversed when reading backwards. */
  readonly sort: readonly SortField[];
  /** Values of the cursor's row for the sort fields, when reading after one. */
  readonly cursor?: readonly string[];
  /** How many rows to read at most (one more than the page, to see whether more follow). */
  readonly limit: number;
}
