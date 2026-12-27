/**
 * One page of a list with the cursors of its neighbours.
 */
export interface IListPage<TRow> {
  /** The rows, in order. */
  readonly rows: readonly TRow[];
  /** Cursor for `page[after]`, when there is a next page. */
  readonly nextCursor?: string;
  /** Cursor for `page[before]`, when there is a previous page. */
  readonly previousCursor?: string;
  /** How many rows all pages hold, when it was counted. */
  readonly total?: number;
}
