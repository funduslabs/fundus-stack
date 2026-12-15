import { type ReactNode } from "react";
import type { IDataTableColumn } from "./IDataTableColumn.ts";
import type { IDataTableSort } from "./IDataTableSort.ts";

export interface IDataTableProps<TRow> {
  readonly columns: readonly IDataTableColumn<TRow>[];
  readonly rows: readonly TRow[];
  readonly getRowId: (row: TRow) => string;
  /** Human-readable name of a row, used in the selection checkbox label. Defaults to the row id. */
  readonly getRowLabel?: ((row: TRow) => string) | undefined;
  /** Accessible table caption; visually hidden unless `showCaption`. */
  readonly caption: string;
  readonly isCaptionShown?: boolean | undefined;
  readonly sort?: IDataTableSort | null | undefined;
  readonly onSortChange?: ((sort: IDataTableSort | null) => void) | undefined;
  /** Enables row checkboxes. Controlled via `selectedRowIds`. */
  readonly selectedRowIds?: ReadonlySet<string> | undefined;
  readonly onSelectedRowIdsChange?: ((ids: Set<string>) => void) | undefined;
  /**
   * Opens a row: the whole row is clickable and highlights on hover. Keep a
   * link or button to the same place in a cell for keyboard users.
   */
  readonly onRowClick?: ((row: TRow) => void) | undefined;
  readonly isLoading?: boolean | undefined;
  readonly loadingRowCount?: number | undefined;
  /** Shown instead of rows when `rows` is empty. */
  readonly emptyState?: ReactNode | undefined;
  readonly className?: string | undefined;
}
