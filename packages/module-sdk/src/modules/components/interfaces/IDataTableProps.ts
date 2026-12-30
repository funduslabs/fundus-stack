import { type ReactNode } from "react";
import type { IDataTableColumn } from "./IDataTableColumn.ts";
import type { IRowAction } from "./IRowAction.ts";
import type { IDataTableSort } from "./IDataTableSort.ts";

/** Props of {@link DataTable}. */
export interface IDataTableProps<TRow> {
  /** The columns, in this order. */
  readonly columns: readonly IDataTableColumn<TRow>[];
  /** The rows of the current page, already sorted and filtered. */
  readonly rows: readonly TRow[];
  /** Returns the stable id of a row, used as its key and in the selection. */
  readonly getRowId: (row: TRow) => string;
  /** Human-readable name of a row, used in the selection checkbox label. Defaults to the row id. */
  readonly getRowLabel?: ((row: TRow) => string) | undefined;
  /** Accessible table caption; visually hidden unless `isCaptionShown`. */
  readonly caption: string;
  /** Shows the caption above the table. */
  readonly isCaptionShown?: boolean | undefined;
  /** The column and direction the rows are sorted by, or `null` for none. */
  readonly sort?: IDataTableSort | null | undefined;
  /** Called when the user sorts by a column, or `null` once they clear the sort. */
  readonly onSortChange?: ((sort: IDataTableSort | null) => void) | undefined;
  /** Enables row checkboxes. Controlled via `selectedRowIds`. */
  readonly selectedRowIds?: ReadonlySet<string> | undefined;
  /** Called with the ids of the selected rows after every change. */
  readonly onSelectedRowIdsChange?: ((ids: Set<string>) => void) | undefined;
  /**
   * Opens a row: the whole row is clickable and highlights on hover. Keep a
   * link or button to the same place in a cell for keyboard users.
   */
  readonly onRowClick?: ((row: TRow) => void) | undefined;
  /** The id of the row whose details are open beside the table, e.g. in a `Drawer`; the row is marked. */
  readonly openRowId?: string | undefined;
  /** Whether `onRowClick` opens this row, for tables where some rows lead nowhere. Every row by default. */
  readonly getCanOpenRow?: ((row: TRow) => boolean) | undefined;
  /**
   * The actions of a row. Adds a last column with a button that opens them as a
   * menu; a right click on the row opens the same menu. A row without
   * actions has neither.
   */
  readonly getRowActions?: ((row: TRow) => readonly IRowAction[]) | undefined;
  /**
   * Whether a narrow gap follows this row, which makes the rows look like two
   * tables under one header. The last row never has one.
   */
  readonly getHasGapBelow?: ((row: TRow) => boolean) | undefined;
  /** Classes of a row, e.g. a background that marks a kind of row; hover and selection show above them. */
  readonly getRowClassName?: ((row: TRow) => string | undefined) | undefined;
  /** Shows placeholder rows instead of `rows`. */
  readonly isLoading?: boolean | undefined;
  /** How many placeholder rows to show while loading; 5 by default. */
  readonly loadingRowCount?: number | undefined;
  /** Shown instead of rows when `rows` is empty. */
  readonly emptyState?: ReactNode | undefined;
  /** Classes of the table. */
  readonly className?: string | undefined;
}
