import { type ReactNode } from "react";
import type { IDataTableColumn } from "./IDataTableColumn.ts";
import type { IDataTableSort } from "./IDataTableSort.ts";

export interface IDataTableProps<TRow> {
  columns: readonly IDataTableColumn<TRow>[];
  rows: readonly TRow[];
  getRowId: (row: TRow) => string;
  /** Human-readable name of a row, used in the selection checkbox label. Defaults to the row id. */
  getRowLabel?: (row: TRow) => string;
  /** Accessible table caption; visually hidden unless `showCaption`. */
  caption: string;
  isCaptionShown?: boolean;
  sort?: IDataTableSort | null;
  onSortChange?: (sort: IDataTableSort | null) => void;
  /** Enables row checkboxes. Controlled via `selectedRowIds`. */
  selectedRowIds?: ReadonlySet<string>;
  onSelectedRowIdsChange?: (ids: Set<string>) => void;
  /**
   * Opens a row: the whole row is clickable and highlights on hover. Keep a
   * link or button to the same place in a cell for keyboard users.
   */
  onRowClick?: (row: TRow) => void;
  isLoading?: boolean;
  loadingRowCount?: number;
  /** Shown instead of rows when `rows` is empty. */
  emptyState?: ReactNode;
  className?: string;
}
