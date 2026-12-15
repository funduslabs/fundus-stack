import { type ReactNode } from "react";
import type { IDataTableColumn } from "./IDataTableColumn.ts";
import type { IDataTableSort } from "./IDataTableSort.ts";

export interface IDataTableProps<TRow> {
  columns: readonly IDataTableColumn<TRow>[];
  rows: readonly TRow[];
  getRowId: (row: TRow) => string;
  /** Human-readable name of a row, used in the selection checkbox label. Defaults to the row id. */
  getRowLabel?: ((row: TRow) => string) | undefined;
  /** Accessible table caption; visually hidden unless `showCaption`. */
  caption: string;
  isCaptionShown?: boolean | undefined;
  sort?: IDataTableSort | null | undefined;
  onSortChange?: ((sort: IDataTableSort | null) => void) | undefined;
  /** Enables row checkboxes. Controlled via `selectedRowIds`. */
  selectedRowIds?: ReadonlySet<string> | undefined;
  onSelectedRowIdsChange?: ((ids: Set<string>) => void) | undefined;
  /**
   * Opens a row: the whole row is clickable and highlights on hover. Keep a
   * link or button to the same place in a cell for keyboard users.
   */
  onRowClick?: ((row: TRow) => void) | undefined;
  isLoading?: boolean | undefined;
  loadingRowCount?: number | undefined;
  /** Shown instead of rows when `rows` is empty. */
  emptyState?: ReactNode | undefined;
  className?: string | undefined;
}
