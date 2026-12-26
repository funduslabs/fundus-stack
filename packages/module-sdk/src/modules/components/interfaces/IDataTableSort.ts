import type { ISortDirection } from "./ISortDirection.ts";

/** The column a `DataTable` is sorted by, and in which direction. */
export interface IDataTableSort {
  /** The id of the column. */
  readonly columnId: string;
  /** Ascending or descending. */
  readonly direction: ISortDirection;
}
