import type { IListRowsRequest } from "./IListRowsRequest.ts";

/**
 * What `pageRowsInMemory` pages.
 */
export interface IPageRowsInMemoryArgs<TRow> {
  /** Every row of the list, filters applied. */
  readonly rows: readonly TRow[];
  /** The request of `readListPage`. */
  readonly request: IListRowsRequest;
  /** The value of a row for a sort field, as text. */
  readonly valueOf: (row: TRow, field: string) => string;
}
