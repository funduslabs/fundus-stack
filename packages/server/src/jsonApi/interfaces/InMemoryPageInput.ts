import type { ListRowsRequest } from "./ListRowsRequest.ts";

/**
 * What `pageRowsInMemory` pages.
 */
export interface InMemoryPageInput<TRow> {
  /** Every row of the list, filters applied. */
  readonly rows: readonly TRow[];
  /** The request of `readListPage`. */
  readonly request: ListRowsRequest;
  /** The value of a row for a sort field, as text. */
  readonly valueOf: (row: TRow, field: string) => string;
}
